export interface WebsiteAnalysis {
  title: string;
  description: string;
  content: string;
  keywords: string[];
  images: string[];
  productInfo?: {
    name?: string;
    price?: string;
    features?: string[];
    category?: string;
  };
}

export interface PostGenerationRequest {
  logoFile?: Express.Multer.File;
  websiteUrl: string;
  postType?: 'promotional' | 'educational' | 'engaging' | 'announcement';
  targetAudience?: string;
  tone?: 'professional' | 'casual' | 'friendly' | 'authoritative';
  platform?: 'instagram' | 'facebook' | 'twitter' | 'linkedin' | 'generic';
  generateImage?: boolean; // New option to enable/disable image generation
}

export interface GeneratedPost {
  caption: string;
  hashtags: string[];
  suggestions: {
    imagePrompt: string;
    bestPostingTimes: string[];
    engagementTips: string[];
  };
  generatedImage?: {
    url: string;
    prompt: string;
    localPath?: string; // If image is downloaded and saved locally
  };
  analysisUsed: WebsiteAnalysis;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface FileUploadConfig {
  maxSize: number;
  allowedTypes: string[];
  destination: string;
} 