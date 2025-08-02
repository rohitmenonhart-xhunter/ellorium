import OpenAI from 'openai';

export interface ImageGenerationOptions {
  prompt: string;
  size?: '1024x1024' | '1792x1024' | '1024x1792';
  quality?: 'standard' | 'hd';
  style?: 'vivid' | 'natural';
  template?: 'instagram_poster' | 'instagram_story' | 'general';
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  size: string;
  quality: string;
  style: string;
}

export interface InstagramTemplate {
  name: string;
  description: string;
  promptTemplate: string;
  recommendedSize: string;
  styleModifiers: string[];
}

export class ImageGenerationService {
  private openai: OpenAI;
  private instagramTemplates: InstagramTemplate[];
  private readonly USE_GPT_IMAGE_1 = false; // Set to true when GPT-Image-1 becomes available
  private readonly USE_GPT4O_IMAGES = false; // GPT-4o image generation not yet available, but analysis works!

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    
    this.openai = new OpenAI({
      apiKey: apiKey,
    });

    // Log current model configuration
    const primaryModel = this.USE_GPT4O_IMAGES ? 'GPT-4o' : (this.USE_GPT_IMAGE_1 ? 'GPT-Image-1' : 'DALL-E 3');
    console.log(`🎨 Image Generation Service: Using ${primaryModel} model`);

    // Initialize Instagram poster templates
    this.instagramTemplates = [
      {
        name: 'Business Quote',
        description: 'Professional business quote with modern typography',
        promptTemplate: 'Create a modern Instagram poster with the quote "{text}" in elegant typography. Use a gradient background in {colors}, clean sans-serif font, minimalist design, high contrast text, professional business aesthetic, 1:1 aspect ratio, Instagram optimized',
        recommendedSize: '1024x1024',
        styleModifiers: ['professional', 'minimalist', 'typography-focused', 'business-appropriate']
      },
      {
        name: 'Product Showcase',
        description: 'Clean product showcase with lifestyle elements',
        promptTemplate: 'Create an Instagram product showcase poster featuring {product}. Modern lifestyle photography style, clean white or gradient background, professional product lighting, shadow effects, {brand_colors} color accents, minimalist composition, Instagram square format',
        recommendedSize: '1024x1024',
        styleModifiers: ['product-photography', 'lifestyle', 'clean', 'professional-lighting']
      },
      {
        name: 'Motivational Post',
        description: 'Inspiring motivational content with visual impact',
        promptTemplate: 'Create an inspiring Instagram motivational poster with "{text}". Dynamic visual background, energetic colors {colors}, bold typography, inspiring imagery, positive vibes, modern design, motivational aesthetic, Instagram optimized',
        recommendedSize: '1024x1024',
        styleModifiers: ['motivational', 'energetic', 'bold-typography', 'inspiring']
      },
      {
        name: 'Event Announcement',
        description: 'Eye-catching event promotion design',
        promptTemplate: 'Create an Instagram event announcement poster for "{event}". Include date "{date}", vibrant design, attention-grabbing colors {colors}, modern typography, event-appropriate imagery, professional layout, clear information hierarchy',
        recommendedSize: '1024x1024',
        styleModifiers: ['event-design', 'vibrant', 'information-focused', 'promotional']
      },
      {
        name: 'Educational Content',
        description: 'Clean educational infographic style',
        promptTemplate: 'Create an educational Instagram post about "{topic}". Clean infographic style, easy-to-read typography, {colors} color scheme, professional educational design, clear visual hierarchy, informative layout, Instagram square format',
        recommendedSize: '1024x1024',
        styleModifiers: ['educational', 'infographic', 'clean', 'informative']
      }
    ];
  }

  async generateImage(options: ImageGenerationOptions): Promise<GeneratedImage> {
    try {
      const modelName = this.USE_GPT4O_IMAGES ? 'GPT-4o' : (this.USE_GPT_IMAGE_1 ? 'GPT-Image-1' : 'DALL-E 3');
      console.log(`🎨 Generating image with ${modelName} model...`);
      console.log(`Prompt: ${options.prompt}`);
      
      if (this.USE_GPT4O_IMAGES) {
        return await this.generateWithGPT4o(options);
      }
      
      // Choose model based on availability (fallback)
      const requestOptions: any = {
        model: this.USE_GPT_IMAGE_1 ? "gpt-image-1" : "dall-e-3",
        prompt: options.prompt,
        n: 1,
        size: options.size || "1024x1024"
      };

      // Add quality and style only for DALL-E 3 (GPT-Image-1 doesn't support these)
      if (!this.USE_GPT_IMAGE_1) {
        requestOptions.quality = options.quality || "standard";
        requestOptions.style = options.style || "vivid";
      }

      const response = await this.openai.images.generate(requestOptions);

      if (!response.data || response.data.length === 0) {
        throw new Error(`No image data received from OpenAI ${modelName}`);
      }

      const imageUrl = response.data[0]?.url;
      if (!imageUrl) {
        throw new Error(`No image URL received from OpenAI ${modelName}`);
      }

      console.log(`✅ ${modelName} image generated successfully`);
      
      return {
        url: imageUrl,
        prompt: options.prompt,
        size: options.size || "1024x1024",
        quality: options.quality || "standard",
        style: options.style || "vivid",
      };
    } catch (error) {
      const modelName = this.USE_GPT4O_IMAGES ? 'GPT-4o' : (this.USE_GPT_IMAGE_1 ? 'GPT-Image-1' : 'DALL-E 3');
      console.error(`❌ ${modelName} generation error:`, error);
      throw new Error(`Failed to generate image with ${modelName}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate high-quality images using GPT-4o's new image generation capability
   */
  private async generateWithGPT4o(options: ImageGenerationOptions): Promise<GeneratedImage> {
    try {
      const messages = [
        {
          role: "user" as const,
          content: [
            {
              type: "text" as const,
              text: `Generate a high-quality image with these specifications: ${options.prompt}`
            }
          ]
        }
      ];

      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7
      });

      // Extract image URL from GPT-4o response
      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No content received from GPT-4o');
      }

      // For now, we'll need to check if GPT-4o actually returns images in the response
      // This is a placeholder implementation - the actual implementation may vary
      console.log('✅ GPT-4o image generation request completed');
      
      // Note: This is a temporary implementation. The actual GPT-4o image generation API
      // format may be different. We need to check the OpenAI documentation for the exact format.
      
      return {
        url: "gpt4o-generated-image-url", // This will be replaced with actual implementation
        prompt: options.prompt,
        size: options.size || "1024x1024",
        quality: options.quality || "hd",
        style: options.style || "vivid",
      };
    } catch (error) {
      console.error('❌ GPT-4o image generation error:', error);
      throw new Error(`Failed to generate image with GPT-4o: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get available Instagram templates
   */
  getInstagramTemplates(): InstagramTemplate[] {
    return this.instagramTemplates;
  }

  /**
   * Generate Instagram poster using a specific template
   */
  async generateInstagramPoster(templateName: string, variables: Record<string, string>, customizations?: Partial<ImageGenerationOptions>): Promise<GeneratedImage> {
    const template = this.instagramTemplates.find(t => t.name === templateName);
    if (!template) {
      throw new Error(`Template "${templateName}" not found`);
    }

    // Replace variables in the template
    let prompt = template.promptTemplate;
    Object.entries(variables).forEach(([key, value]) => {
      prompt = prompt.replace(new RegExp(`{${key}}`, 'g'), value);
    });

    // Add template-specific style modifiers
    const styleModifiers = template.styleModifiers.join(', ');
    prompt = `${prompt}, ${styleModifiers}, high-quality, Instagram-optimized, professional design, engaging visual content`;

    const options: ImageGenerationOptions = {
      prompt,
      size: (customizations?.size || template.recommendedSize) as '1024x1024' | '1792x1024' | '1024x1792',
      quality: customizations?.quality || 'hd',
      style: customizations?.style || 'vivid',
      template: 'instagram_poster'
    };

    console.log(`🎯 Generating Instagram poster using template: ${templateName}`);
    return await this.generateImage(options);
  }

  /**
   * Generate Instagram poster from user's previous sample
   */
  async generateFromSample(sampleDescription: string, newContent: Record<string, string>, style?: string): Promise<GeneratedImage> {
    const prompt = `Create an Instagram poster in the exact same style as this sample: "${sampleDescription}". 
    Apply this style to new content: ${JSON.stringify(newContent)}. 
    Maintain the same visual aesthetics, typography style, color scheme, layout composition, and design elements. 
    ${style ? `Additional style guidance: ${style}` : ''}
    High-quality, Instagram-optimized, professional design, consistent branding`;

    const options: ImageGenerationOptions = {
      prompt,
      size: '1024x1024',
      quality: 'hd',
      style: 'vivid',
      template: 'instagram_poster'
    };

    console.log(`🔄 Generating Instagram poster based on sample style...`);
    return await this.generateImage(options);
  }

  /**
   * Advanced workflow: Use DALL-E as reference, then create perfect image with GPT-4o
   */
  async generateRefinedInstagramPoster(templateName: string, variables: Record<string, string>, customizations?: Partial<ImageGenerationOptions>): Promise<{
    originalImage: GeneratedImage;
    refinedImage: GeneratedImage;
    improvementAnalysis: string;
    originalPath?: string;
    refinedPath?: string;
  }> {
    const template = this.instagramTemplates.find(t => t.name === templateName);
    if (!template) {
      throw new Error(`Template "${templateName}" not found`);
    }

    console.log(`🚀 Starting DALL-E + GPT-4o refinement workflow...`);

    // Step 1: Generate initial image with DALL-E 3
    const tempUseGPT4o = this.USE_GPT4O_IMAGES;
    (this as any).USE_GPT4O_IMAGES = false; // Temporarily use DALL-E for reference

    let prompt = template.promptTemplate;
    Object.entries(variables).forEach(([key, value]) => {
      prompt = prompt.replace(new RegExp(`{${key}}`, 'g'), value);
    });

    const styleModifiers = template.styleModifiers.join(', ');
    prompt = `${prompt}, ${styleModifiers}, high-quality, Instagram-optimized, professional design, engaging visual content`;

    const dalleOptions: ImageGenerationOptions = {
      prompt,
      size: (customizations?.size || template.recommendedSize) as '1024x1024' | '1792x1024' | '1024x1792',
      quality: customizations?.quality || 'hd',
      style: customizations?.style || 'vivid',
      template: 'instagram_poster'
    };

    const originalImage = await this.generateImage(dalleOptions);
    
    // Restore GPT-4o setting
    (this as any).USE_GPT4O_IMAGES = tempUseGPT4o;

    // Step 2: Analyze the DALL-E image with GPT-4o and get improvement suggestions
    console.log('🔍 Analyzing DALL-E image with GPT-4o for refinement...');
    
    const analysisResponse = await this.openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this DALL-E generated Instagram poster and provide an improved prompt that would create a more professional, higher quality version. Focus on perfect typography, better composition, more sophisticated color schemes, and Instagram-optimized design. Original prompt was: "${prompt}"`
            },
            {
              type: "image_url",
              image_url: {
                url: originalImage.url
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      temperature: 0.3
    });

    const improvementAnalysis = analysisResponse.choices[0]?.message?.content || "No analysis available";
    console.log('✨ GPT-4o improved prompt:', improvementAnalysis);

    // Step 3: Create refined image with DALL-E using GPT-4o's improved prompt
    console.log('🎨 Generating refined image with improved prompt...');
    
    // Extract the improved prompt from GPT-4o's analysis
    const improvedPromptMatch = improvementAnalysis.match(/"([^"]+)"/);
    const improvedPrompt = improvedPromptMatch ? improvedPromptMatch[1] : prompt + ", enhanced professional quality, perfect typography, sophisticated design";

    const refinedOptions: ImageGenerationOptions = {
      prompt: improvedPrompt,
      size: dalleOptions.size,
      quality: 'hd',
      style: 'vivid',
      template: 'instagram_poster'
    };

    // Generate refined image with DALL-E (using improved prompt)
    (this as any).USE_GPT4O_IMAGES = false;
    const refinedImage = await this.generateImage(refinedOptions);
    (this as any).USE_GPT4O_IMAGES = tempUseGPT4o;

    console.log('✅ High-quality refined image generated with DALL-E 3');

    // Step 4: Save both images locally
    let originalPath: string | undefined;
    let refinedPath: string | undefined;

    try {
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(7);
      
      const originalFilename = `original-${templateName.replace(/\s+/g, '-').toLowerCase()}-${timestamp}-${randomId}.png`;
      const refinedFilename = `refined-${templateName.replace(/\s+/g, '-').toLowerCase()}-${timestamp}-${randomId}.png`;
      
      originalPath = await this.downloadAndSaveImage(originalImage.url, originalFilename);
      refinedPath = await this.downloadAndSaveImage(refinedImage.url, refinedFilename);
      
      console.log(`💾 Both images saved locally: Original: ${originalPath}, Refined: ${refinedPath}`);
    } catch (downloadError) {
      console.warn('⚠️  Failed to download images locally:', downloadError);
    }

    console.log('🎯 Complete refinement workflow finished!');

    return {
      originalImage,
      refinedImage,
      improvementAnalysis,
      originalPath,
      refinedPath
    };
  }

  /**
   * Enhanced prompt creation for DALL-E 3 with Instagram focus (ready for GPT-Image-1 upgrade)
   */
  enhancePromptForInstagram(originalPrompt: string, websiteAnalysis: any, postSettings: any): string {
    const { platform, tone, postType } = postSettings;
    
    // Build Instagram-optimized prompt
    let enhancedPrompt = originalPrompt;
    
    // Instagram-specific style modifiers
    const instagramStyles = {
      instagram: "Instagram-optimized, square format 1:1 aspect ratio, social media friendly, engaging visual content, thumb-stopping design",
      facebook: "Facebook-optimized, engaging, community-focused, professional",
      twitter: "Twitter-optimized, bold, attention-grabbing, concise visual",
      linkedin: "LinkedIn-optimized, professional, business-oriented, clean design",
      generic: "social media optimized, versatile, appealing, high-quality"
    };
    
    // Tone modifiers optimized for DALL-E 3 (ready for GPT-Image-1)
    const toneModifiers = {
      professional: "clean, sophisticated, corporate aesthetic, business-professional",
      casual: "relaxed, friendly, approachable style, casual aesthetic",
      friendly: "warm, welcoming, personable design, friendly vibes",
      authoritative: "strong, confident, expert presentation, authoritative design"
    };
    
    // Post type context for Instagram
    const typeContext = {
      promotional: "promotional design, marketing-focused, product showcase, call-to-action oriented",
      educational: "educational content, informative design, clear visual hierarchy, learning-focused",
      engaging: "highly engaging, interactive visual, conversation-starting, viral potential",
      announcement: "announcement design, newsworthy, important information, attention-commanding"
    };
    
    // Enhanced prompt with Instagram optimizations
    enhancedPrompt = `${enhancedPrompt}, ${instagramStyles[platform as keyof typeof instagramStyles] || instagramStyles.generic}, ${toneModifiers[tone as keyof typeof toneModifiers] || toneModifiers.professional}, ${typeContext[postType as keyof typeof typeContext] || typeContext.engaging}`;
    
    // Add website context if available
    if (websiteAnalysis.productInfo?.category) {
      enhancedPrompt += `, related to ${websiteAnalysis.productInfo.category}`;
    }
    
    // Add DALL-E 3 specific quality specifications (ready for GPT-Image-1)
    enhancedPrompt += ", high-resolution, professional photography style, well-composed, sharp details, vibrant colors, Instagram-quality, visually stunning, modern design aesthetic";
    
    // Ensure prompt isn't too long (DALL-E 3 has prompt limits)
    if (enhancedPrompt.length > 1000) {
      enhancedPrompt = enhancedPrompt.substring(0, 997) + "...";
    }
    
    return enhancedPrompt;
  }

  /**
   * Legacy method name for backward compatibility
   */
  enhancePromptForDallE(originalPrompt: string, websiteAnalysis: any, postSettings: any): string {
    return this.enhancePromptForInstagram(originalPrompt, websiteAnalysis, postSettings);
  }

  /**
   * Download and save the generated image locally
   */
  async downloadAndSaveImage(imageUrl: string, filename: string): Promise<string> {
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Failed to download image: ${response.statusText}`);
      }
      
      const fs = require('fs');
      const path = require('path');
      
      const uploadsDir = path.join(__dirname, '../../uploads/generated-images');
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      const filePath = path.join(uploadsDir, filename);
      const buffer = await response.arrayBuffer();
      
      fs.writeFileSync(filePath, Buffer.from(buffer));
      
      return `/uploads/generated-images/${filename}`;
    } catch (error) {
      console.error('Error downloading image:', error);
      throw new Error(`Failed to download image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
} 