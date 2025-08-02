import { GoogleGenerativeAI } from '@google/generative-ai';
import { WebsiteAnalysis, GeneratedPost } from '../types';

export class AIService {
  private genAI: GoogleGenerativeAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generatePost(
    websiteAnalysis: WebsiteAnalysis,
    options: {
      postType?: string;
      targetAudience?: string;
      tone?: string;
      platform?: string;
    } = {}
  ): Promise<GeneratedPost> {
    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = this.buildPrompt(websiteAnalysis, options);
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parseAIResponse(text, websiteAnalysis);
    } catch (error) {
      console.error('AI generation error:', error);
      throw new Error(`Failed to generate post: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private buildPrompt(analysis: WebsiteAnalysis, options: any): string {
    const {
      postType = 'promotional',
      targetAudience = 'general audience',
      tone = 'professional',
      platform = 'instagram'
    } = options;

    return `
You are an expert social media marketing specialist. Create an engaging ${platform} post for the following website/product.

WEBSITE ANALYSIS:
- Title: ${analysis.title}
- Description: ${analysis.description}
- Content: ${analysis.content.substring(0, 1000)}...
- Keywords: ${analysis.keywords.join(', ')}
${analysis.productInfo ? `
- Product Info:
  - Category: ${analysis.productInfo.category || 'N/A'}
  - Price: ${analysis.productInfo.price || 'N/A'}
  - Features: ${analysis.productInfo.features?.join(', ') || 'N/A'}
` : ''}

REQUIREMENTS:
- Post Type: ${postType}
- Target Audience: ${targetAudience}
- Tone: ${tone}
- Platform: ${platform}

Please generate a complete social media post with the following structure. Return ONLY valid JSON:

{
  "caption": "Engaging caption text (2-3 sentences max, include call-to-action)",
  "hashtags": ["array", "of", "relevant", "hashtags", "10-15", "hashtags"],
  "suggestions": {
    "imagePrompt": "Detailed description for AI image generation that would complement this post",
    "bestPostingTimes": ["array", "of", "optimal", "posting", "times"],
    "engagementTips": ["array", "of", "3-5", "tips", "to", "increase", "engagement"]
  }
}

Guidelines:
- Caption should be compelling and include the main value proposition
- Hashtags should be a mix of popular and niche-specific tags
- Image prompt should describe a visually appealing image that represents the product/service
- Consider ${platform} best practices and character limits
- Make it ${tone} in tone and appropriate for ${targetAudience}
- Include a clear call-to-action in the caption
`;
  }

  private parseAIResponse(text: string, analysis: WebsiteAnalysis): GeneratedPost {
    try {
      // Extract JSON from the response (AI might include other text)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Validate required fields
      if (!parsed.caption || !parsed.hashtags || !parsed.suggestions) {
        throw new Error('Invalid AI response structure');
      }

      return {
        caption: parsed.caption,
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
        suggestions: {
          imagePrompt: parsed.suggestions.imagePrompt || '',
          bestPostingTimes: Array.isArray(parsed.suggestions.bestPostingTimes) 
            ? parsed.suggestions.bestPostingTimes 
            : ['9:00 AM', '1:00 PM', '5:00 PM'],
          engagementTips: Array.isArray(parsed.suggestions.engagementTips)
            ? parsed.suggestions.engagementTips
            : ['Use engaging visuals', 'Ask questions', 'Post consistently']
        },
        analysisUsed: analysis
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);
      
      // Fallback response if parsing fails
      return {
        caption: this.generateFallbackCaption(analysis),
        hashtags: this.generateFallbackHashtags(analysis),
        suggestions: {
          imagePrompt: `Professional image showcasing ${analysis.title} with modern, clean design`,
          bestPostingTimes: ['9:00 AM', '1:00 PM', '5:00 PM', '7:00 PM'],
          engagementTips: [
            'Use high-quality visuals',
            'Post at optimal times',
            'Engage with your audience',
            'Use relevant hashtags',
            'Include clear call-to-action'
          ]
        },
        analysisUsed: analysis
      };
    }
  }

  private generateFallbackCaption(analysis: WebsiteAnalysis): string {
    const title = analysis.title || 'Our Product';
    const description = analysis.description || 'Check out what we have to offer!';
    
    return `🌟 ${title} 🌟\n\n${description.substring(0, 100)}...\n\nLearn more and get started today! 🚀\n\n#innovation #quality #business`;
  }

  private generateFallbackHashtags(analysis: WebsiteAnalysis): string[] {
    const baseHashtags = ['business', 'innovation', 'quality', 'professional', 'service'];
    const keywordHashtags = analysis.keywords.slice(0, 8).map(keyword => 
      keyword.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
    );
    
    return [...baseHashtags, ...keywordHashtags].slice(0, 12);
  }

  async analyzeSentiment(text: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
  }> {
    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const prompt = `
Analyze the sentiment of the following text and return ONLY a JSON response:

Text: "${text}"

Return format:
{
  "sentiment": "positive|negative|neutral",
  "confidence": 0.0-1.0
}
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const aiText = response.text();

      const jsonMatch = aiText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          sentiment: parsed.sentiment || 'neutral',
          confidence: parsed.confidence || 0.5
        };
      }

      return { sentiment: 'neutral', confidence: 0.5 };
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return { sentiment: 'neutral', confidence: 0.5 };
    }
  }
} 