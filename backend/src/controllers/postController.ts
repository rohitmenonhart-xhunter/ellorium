import { Request, Response } from 'express';
import { WebScraper } from '../utils/webscraper';
import { AIService } from '../services/aiService';
import { ImageGenerationService } from '../services/imageGenerationService';
import { cleanupUploadedFile } from '../middleware/upload';
import { ApiResponse, PostGenerationRequest, GeneratedPost } from '../types';

import { Post } from '../models/Post';

export class PostController {
  private aiService: AIService;
  private imageService: ImageGenerationService | null;

  constructor() {
    this.aiService = new AIService();
    
    // Initialize ImageGenerationService only if OpenAI API key is available
    try {
      if (process.env.OPENAI_API_KEY) {
        this.imageService = new ImageGenerationService();
        console.log('✅ OpenAI Image Generation Service initialized');
      } else {
        this.imageService = null;
        console.warn('⚠️ OpenAI API key not found. Image generation will not be available.');
      }
    } catch (error) {
      console.error('❌ Failed to initialize ImageGenerationService:', error);
      this.imageService = null;
    }
  }


  async createPost(req: Request, res: Response): Promise<void> {
    let uploadedFilePath: string | undefined;

    try {
      const {
        websiteUrl,
        postType = 'promotional',
        targetAudience = 'general audience',
        tone = 'professional',
        platform = 'instagram',
        generateImage = true // Default to true for image generation
      } = req.body as PostGenerationRequest;

      // Validate required fields
      if (!websiteUrl) {
        res.status(400).json({
          success: false,
          message: 'Website URL is required'
        } as ApiResponse<never>);
        return;
      }

      // Handle uploaded logo file
      if (req.file) {
        uploadedFilePath = req.file.path;
        console.log(`Logo uploaded: ${req.file.filename}`);
      }

      console.log(`Starting post generation for: ${websiteUrl}`);

      // Step 1: Scrape website
      console.log('Scraping website...');
      const websiteAnalysis = await WebScraper.scrapeWebsite(websiteUrl);
      
      if (!websiteAnalysis.content || websiteAnalysis.content.length < 50) {
        res.status(400).json({
          success: false,
          message: 'Unable to extract meaningful content from the website. Please check the URL and try again.'
        } as ApiResponse<never>);
        return;
      }

      console.log(`Website analysis complete. Content length: ${websiteAnalysis.content.length}`);

      // Step 2: Generate post using AI
      console.log('Generating post with AI...');
      const generatedPost = await this.aiService.generatePost(websiteAnalysis, {
        postType,
        targetAudience,
        tone,
        platform
      });

      console.log('Post generation complete');

      // Step 3: Generate image if requested and OPENAI_API_KEY is available
      let generatedImage: { url: string; prompt: string; localPath?: string } | undefined;
      
      console.log(`Image generation requested: ${generateImage}`);
      console.log(`Image service available: ${!!this.imageService}`);
      
      if (generateImage && this.imageService) {
        try {
          console.log('🎨 Starting Instagram-optimized image generation...');
          
          // Use Instagram-optimized prompt enhancement
          const enhancedPrompt = this.imageService.enhancePromptForInstagram(
            generatedPost.suggestions.imagePrompt,
            websiteAnalysis,
            { platform, tone, postType }
          );

          console.log('Enhanced Instagram prompt:', enhancedPrompt);

          const imageResult = await this.imageService.generateImage({
            prompt: enhancedPrompt,
            size: '1024x1024',
            quality: 'standard',
            style: 'vivid',
            template: platform === 'instagram' ? 'instagram_poster' : 'general'
          });

          console.log('✅ Instagram-optimized image generated successfully:', imageResult.url);

          // Optionally download and save the image locally
          let localPath: string | undefined = undefined;
          try {
            const filename = `post-${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
            localPath = await this.imageService.downloadAndSaveImage(imageResult.url, filename);
            console.log(`💾 Image saved locally: ${localPath}`);
          } catch (downloadError) {
            console.warn('⚠️  Failed to download image locally, using URL only:', downloadError);
          }

          generatedImage = {
            url: imageResult.url,
            prompt: enhancedPrompt,
            localPath: localPath
          };

          console.log('🎨 Instagram-optimized image generation complete:', generatedImage);
        } catch (imageError) {
          console.error('❌ Image generation failed:', imageError);
          // Continue without image - don't fail the entire request
        }
      } else if (generateImage && !this.imageService) {
        console.warn('⚠️  Image generation requested but OpenAI service not available');
        
        // For testing purposes, create a mock image when in development mode
        if (process.env.NODE_ENV === 'development') {
          console.log('🧪 Creating mock image for testing...');
          generatedImage = {
            url: 'https://picsum.photos/1024/1024?random=' + Math.floor(Math.random() * 1000),
            prompt: `${generatedPost.suggestions.imagePrompt} (Mock image for testing - OpenAI API not configured)`,
            localPath: undefined
          };
          console.log('🎨 Mock image created for testing:', generatedImage);
        }
      } else {
        console.log('ℹ️  Image generation not requested');
      }

      // Step 4: Save to database if user is authenticated
      let savedPost = null;
      if (req.user) {
        try {
          savedPost = new Post({
            userId: req.user._id,
            websiteUrl,
            logoUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
            postSettings: {
              postType,
              platform,
              tone,
              targetAudience
            },
            generatedContent: {
              caption: generatedPost.caption,
              hashtags: generatedPost.hashtags,
              imagePrompt: generatedPost.suggestions.imagePrompt,
              bestPostingTimes: generatedPost.suggestions.bestPostingTimes,
              engagementTips: generatedPost.suggestions.engagementTips
            },
            generatedImage: generatedImage ? {
              url: generatedImage.url,
              prompt: generatedImage.prompt,
              localPath: generatedImage.localPath
            } : undefined,
            websiteAnalysis: {
              title: websiteAnalysis.title,
              description: websiteAnalysis.description,
              keywords: websiteAnalysis.keywords,
              productInfo: websiteAnalysis.productInfo
            },
            status: 'draft'
          });

          await savedPost.save();
          console.log(`Post saved to database with ID: ${savedPost._id}`);
        } catch (dbError) {
          console.error('Failed to save post to database:', dbError);
          // Continue execution even if database save fails
        }
      }

      // Step 5: Return response
      const response: ApiResponse<GeneratedPost & { logoUrl?: string; postId?: string }> = {
        success: true,
        data: {
          ...generatedPost,
          generatedImage: generatedImage,
          logoUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
          postId: savedPost?._id?.toString()
        },
        message: 'Post generated successfully'
      };

      console.log('📤 Sending response with generated image:', !!response.data?.generatedImage);
      console.log('🔗 Generated image URL:', response.data?.generatedImage?.url);

      res.status(200).json(response);

    } catch (error) {
      console.error('Post creation error:', error);
      
      // Cleanup uploaded file on error
      if (uploadedFilePath) {
        cleanupUploadedFile(uploadedFilePath);
      }

      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      res.status(500).json({
        success: false,
        message: 'Failed to generate post',
        error: errorMessage
      } as ApiResponse<never>);
    }
  }

  /**
   * Get available Instagram templates
   */
  async getInstagramTemplates(req: Request, res: Response): Promise<void> {
    try {
      if (!this.imageService) {
        res.status(503).json({
          success: false,
          message: 'Image generation service not available'
        } as ApiResponse<never>);
        return;
      }

      const templates = this.imageService.getInstagramTemplates();
      
      res.status(200).json({
        success: true,
        data: templates,
        message: 'Instagram templates retrieved successfully'
      } as ApiResponse<typeof templates>);

    } catch (error) {
      console.error('Error fetching Instagram templates:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve Instagram templates',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  /**
   * Generate Instagram poster using a specific template
   */
  async createInstagramPoster(req: Request, res: Response): Promise<void> {
    try {
      if (!this.imageService) {
        res.status(503).json({
          success: false,
          message: 'Image generation service not available'
        } as ApiResponse<never>);
        return;
      }

      const { templateName, variables, customizations } = req.body;

      if (!templateName || !variables) {
        res.status(400).json({
          success: false,
          message: 'Template name and variables are required'
        } as ApiResponse<never>);
        return;
      }

      console.log(`🎯 Creating Instagram poster with template: ${templateName}`);

      const imageResult = await this.imageService.generateInstagramPoster(
        templateName,
        variables,
        customizations
      );

      // Save the image locally
      let localPath: string | undefined = undefined;
      try {
        const filename = `instagram-${templateName.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
        localPath = await this.imageService.downloadAndSaveImage(imageResult.url, filename);
        console.log(`💾 Instagram poster saved locally: ${localPath}`);
      } catch (downloadError) {
        console.warn('⚠️  Failed to download Instagram poster locally:', downloadError);
      }

      const response = {
        success: true,
        data: {
          ...imageResult,
          localPath,
          templateUsed: templateName,
          variables
        },
        message: 'Instagram poster generated successfully'
      };

      console.log('✅ Instagram poster generation complete');
      res.status(200).json(response);

    } catch (error) {
      console.error('Instagram poster creation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate Instagram poster',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  /**
   * Generate Instagram poster based on a user's previous sample
   */
  async createFromSample(req: Request, res: Response): Promise<void> {
    try {
      if (!this.imageService) {
        res.status(503).json({
          success: false,
          message: 'Image generation service not available'
        } as ApiResponse<never>);
        return;
      }

      const { sampleDescription, newContent, style } = req.body;

      if (!sampleDescription || !newContent) {
        res.status(400).json({
          success: false,
          message: 'Sample description and new content are required'
        } as ApiResponse<never>);
        return;
      }

      console.log(`🔄 Creating Instagram poster based on sample style...`);

      const imageResult = await this.imageService.generateFromSample(
        sampleDescription,
        newContent,
        style
      );

      // Save the image locally
      let localPath: string | undefined = undefined;
      try {
        const filename = `sample-based-${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
        localPath = await this.imageService.downloadAndSaveImage(imageResult.url, filename);
        console.log(`💾 Sample-based poster saved locally: ${localPath}`);
      } catch (downloadError) {
        console.warn('⚠️  Failed to download sample-based poster locally:', downloadError);
      }

      const response = {
        success: true,
        data: {
          ...imageResult,
          localPath,
          basedOnSample: sampleDescription,
          newContent
        },
        message: 'Instagram poster generated from sample successfully'
      };

      console.log('✅ Sample-based poster generation complete');
      res.status(200).json(response);

    } catch (error) {
      console.error('Sample-based poster creation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate poster from sample',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  /**
   * Generate refined Instagram poster using DALL-E + GPT-4o workflow
   */
  async createRefinedInstagramPoster(req: Request, res: Response): Promise<void> {
    try {
      if (!this.imageService) {
        res.status(503).json({
          success: false,
          message: 'Image generation service not available'
        } as ApiResponse<never>);
        return;
      }

      const { templateName, variables, customizations } = req.body;

      if (!templateName || !variables) {
        res.status(400).json({
          success: false,
          message: 'Template name and variables are required'
        } as ApiResponse<never>);
        return;
      }

      console.log(`🚀 Creating refined Instagram poster with template: ${templateName}`);

      const result = await this.imageService.generateRefinedInstagramPoster(
        templateName,
        variables,
        customizations
      );

      const response = {
        success: true,
        data: {
          originalImage: result.originalImage,
          refinedImage: result.refinedImage,
          improvementAnalysis: result.improvementAnalysis,
          originalPath: result.originalPath,
          refinedPath: result.refinedPath,
          templateUsed: templateName,
          variables,
          workflow: 'DALL-E + GPT-4o Refinement'
        },
        message: 'Refined Instagram poster generated successfully'
      };

      console.log('✅ Refined Instagram poster generation complete');
      res.status(200).json(response);

    } catch (error) {
      console.error('Refined Instagram poster creation error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate refined Instagram poster',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  async getUserPosts(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      const posts = await Post.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const totalPosts = await Post.countDocuments({ userId: req.user._id });
      const totalPages = Math.ceil(totalPosts / limit);

      res.status(200).json({
        success: true,
        data: {
          posts,
          pagination: {
            currentPage: page,
            totalPages,
            totalPosts,
            hasNext: page < totalPages,
            hasPrev: page > 1
          }
        },
        message: 'Posts retrieved successfully'
      } as ApiResponse<{ posts: any[], pagination: any }>);

    } catch (error) {
      console.error('Error retrieving user posts:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve posts',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  async getPost(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      const postId = req.params.postId;
      
      const post = await Post.findOne({ _id: postId, userId: req.user._id });
      
      if (!post) {
        res.status(404).json({
          success: false,
          message: 'Post not found'
        } as ApiResponse<never>);
        return;
      }

      res.status(200).json({
        success: true,
        data: post,
        message: 'Post retrieved successfully'
      } as ApiResponse<typeof post>);

    } catch (error) {
      console.error('Error retrieving post:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve post',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  async updatePost(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      const postId = req.params.postId;
      const updates = req.body;
      
      const post = await Post.findOneAndUpdate(
        { _id: postId, userId: req.user._id },
        { $set: updates, updatedAt: new Date() },
        { new: true }
      );
      
      if (!post) {
        res.status(404).json({
          success: false,
          message: 'Post not found'
        } as ApiResponse<never>);
        return;
      }

      res.status(200).json({
        success: true,
        data: post,
        message: 'Post updated successfully'
      } as ApiResponse<typeof post>);

    } catch (error) {
      console.error('Error updating post:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update post',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  async deletePost(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      const postId = req.params.id;
      
      const post = await Post.findOne({ _id: postId, userId: req.user._id });
      
      if (!post) {
        res.status(404).json({
          success: false,
          message: 'Post not found'
        } as ApiResponse<never>);
        return;
      }

      await Post.deleteOne({ _id: postId, userId: req.user._id });

      res.status(200).json({
        success: true,
        message: 'Post deleted successfully'
      } as ApiResponse<never>);

    } catch (error) {
      console.error('Error deleting post:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete post',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse<never>);
    }
  }

  async analyzeWebsite(req: Request, res: Response): Promise<void> {
    try {
      const { websiteUrl } = req.body;

      if (!websiteUrl) {
        res.status(400).json({
          success: false,
          message: 'Website URL is required'
        } as ApiResponse<never>);
        return;
      }

      console.log(`Analyzing website: ${websiteUrl}`);
      const analysis = await WebScraper.scrapeWebsite(websiteUrl);

      res.status(200).json({
        success: true,
        data: analysis,
        message: 'Website analyzed successfully'
      } as ApiResponse<typeof analysis>);

    } catch (error) {
      console.error('Website analysis error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      res.status(500).json({
        success: false,
        message: 'Failed to analyze website',
        error: errorMessage
      } as ApiResponse<never>);
    }
  }

  async getPostSuggestions(req: Request, res: Response): Promise<void> {
    try {
      const { 
        content, 
        platform = 'instagram',
        industry 
      } = req.body;

      if (!content) {
        res.status(400).json({
          success: false,
          message: 'Content is required'
        } as ApiResponse<never>);
        return;
      }

      // Create a mock analysis for suggestions
      const mockAnalysis = {
        title: 'Content Optimization',
        description: content.substring(0, 160),
        content: content,
        keywords: content.split(' ').slice(0, 10),
        images: [],
        productInfo: industry ? { category: industry } : undefined
      };

      const suggestions = await this.aiService.generatePost(mockAnalysis, {
        platform,
        postType: 'engaging'
      });

      res.status(200).json({
        success: true,
        data: suggestions,
        message: 'Suggestions generated successfully'
      } as ApiResponse<typeof suggestions>);

    } catch (error) {
      console.error('Suggestions generation error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      res.status(500).json({
        success: false,
        message: 'Failed to generate suggestions',
        error: errorMessage
      } as ApiResponse<never>);
    }
  }

  async analyzePostSentiment(req: Request, res: Response): Promise<void> {
    try {
      const { text } = req.body;

      if (!text) {
        res.status(400).json({
          success: false,
          message: 'Text is required for sentiment analysis'
        } as ApiResponse<never>);
        return;
      }

      const sentiment = await this.aiService.analyzeSentiment(text);

      res.status(200).json({
        success: true,
        data: sentiment,
        message: 'Sentiment analysis completed'
      } as ApiResponse<typeof sentiment>);

    } catch (error) {
      console.error('Sentiment analysis error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      res.status(500).json({
        success: false,
        message: 'Failed to analyze sentiment',
        error: errorMessage
      } as ApiResponse<never>);
    }
  }
}

export const postController = new PostController(); 