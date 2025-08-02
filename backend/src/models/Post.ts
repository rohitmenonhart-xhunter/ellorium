import mongoose, { Document, Schema } from 'mongoose';

export interface IPost extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  websiteUrl: string;
  logoUrl?: string;
  postSettings: {
    postType: string;
    platform: string;
    tone: string;
    targetAudience: string;
  };
  generatedContent: {
    caption: string;
    hashtags: string[];
    imagePrompt: string;
    bestPostingTimes: string[];
    engagementTips: string[];
  };
  generatedImage: {
    url: string | null;
    prompt: string | null;
    localPath: string | null;
  };
  websiteAnalysis: {
    title: string;
    description: string;
    keywords: string[];
    productInfo?: {
      category?: string;
      price?: string;
      features?: string[];
    };
  };
  status: 'draft' | 'published' | 'scheduled';
  publishedAt?: Date;
  scheduledFor?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  websiteUrl: {
    type: String,
    required: [true, 'Website URL is required'],
    trim: true
  },
  logoUrl: {
    type: String,
    default: null
  },
  postSettings: {
    postType: {
      type: String,
      required: true,
      enum: ['promotional', 'educational', 'engaging', 'announcement']
    },
    platform: {
      type: String,
      required: true,
      enum: ['instagram', 'facebook', 'twitter', 'linkedin', 'generic']
    },
    tone: {
      type: String,
      required: true,
      enum: ['professional', 'casual', 'friendly', 'authoritative']
    },
    targetAudience: {
      type: String,
      required: true,
      trim: true
    }
  },
  generatedContent: {
    caption: {
      type: String,
      required: true
    },
    hashtags: [{
      type: String,
      trim: true
    }],
    imagePrompt: {
      type: String,
      required: true
    },
    bestPostingTimes: [{
      type: String
    }],
    engagementTips: [{
      type: String
    }]
  },
  generatedImage: {
    url: {
      type: String,
      default: null
    },
    prompt: {
      type: String,
      default: null
    },
    localPath: {
      type: String,
      default: null
    }
  },
  websiteAnalysis: {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    keywords: [{
      type: String,
      trim: true
    }],
    productInfo: {
      category: {
        type: String,
        default: null
      },
      price: {
        type: String,
        default: null
      },
      features: [{
        type: String
      }]
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'scheduled'],
    default: 'draft'
  },
  publishedAt: {
    type: Date,
    default: null
  },
  scheduledFor: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      const obj = ret as any;
      delete obj.__v;
      return obj;
    }
  }
});

// Create indexes for better query performance
PostSchema.index({ userId: 1, createdAt: -1 });
PostSchema.index({ 'postSettings.platform': 1 });
PostSchema.index({ status: 1 });
PostSchema.index({ scheduledFor: 1 });

export const Post = mongoose.model<IPost>('Post', PostSchema); 