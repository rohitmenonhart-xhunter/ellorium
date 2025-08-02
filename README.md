# Ellorium - AI Marketing Automation Platform

A modern, futuristic AI-powered marketing automation platform that helps businesses create engaging social media content effortlessly. Built with React, Node.js, Express, MongoDB, and powered by Google's Gemini AI and OpenAI's DALL-E for image generation.

## 🚀 Features

### Core Functionality
- **AI-Powered Content Generation**: Create engaging posts from any website URL
- **AI Image Generation**: Generate custom images using OpenAI's DALL-E 3 based on content context
- **Multi-Step Post Creation**: Guided workflow for logo upload, website analysis, and content generation
- **Smart Web Scraping**: Extract and analyze content from any website
- **AI Content Analysis**: Generate captions, hashtags, image prompts, and engagement tips
- **User Authentication**: Secure login/registration with JWT tokens
- **User-Specific Post Management**: Save, view, edit, and delete posts per user
- **Responsive Design**: Modern dark theme with glassmorphism effects

### Authentication & User Management
- **Secure Registration/Login**: Password hashing with bcrypt
- **JWT Token Authentication**: Access and refresh token system
- **User Profiles**: Manage personal information and company details
- **Protected Routes**: Frontend and backend route protection
- **Persistent Sessions**: Auto-login with stored tokens

### AI & Automation
- **Google Gemini Integration**: Advanced AI for content generation
- **OpenAI DALL-E 3 Integration**: AI-powered image generation tailored to content
- **Website Analysis**: Automatic content extraction and analysis
- **Sentiment Analysis**: Understand content tone and emotion
- **Platform-Specific Optimization**: Tailored content for different social platforms
- **Smart Suggestions**: AI-powered engagement and timing recommendations

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for modern styling
- **React Router** for navigation
- **React Hook Form** with Yup validation
- **Axios** for API communication
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **Puppeteer** for web scraping
- **Google Gemini AI** for content generation
- **OpenAI API** for DALL-E 3 image generation
- **Helmet** for security headers
- **Rate limiting** for API protection

### Database
- **MongoDB Atlas** for cloud database
- **User collections** for authentication
- **Post collections** for content management
- **Indexed queries** for performance

## 📁 Project Structure

```
ellorium/
├── fronendellorium/          # React frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── contexts/        # React contexts (Auth)
│   │   └── main.tsx        # App entry point
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── backend/                # Express backend
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── models/        # MongoDB models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Custom middleware
│   │   ├── services/      # Business logic
│   │   ├── utils/         # Helper functions
│   │   └── server.ts      # Server entry point
│   ├── scripts/           # Utility scripts
│   ├── uploads/           # File upload storage
│   │   └── generated-images/ # AI-generated images
│   └── package.json       # Backend dependencies
└── README.md              # This file
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key
- OpenAI API key (for image generation)

### Environment Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ellorium
   ```

2. **Backend Configuration**
   ```bash
   cd backend
   cp env.example .env
   ```

   Update `backend/.env` with your configuration:
   ```env
   PORT=5001
   NODE_ENV=development
   GEMINI_API_KEY=your_gemini_api_key
   OPENAI_API_KEY=your_openai_api_key
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=http://localhost:5173
   MAX_FILE_SIZE=10485760
   UPLOAD_DIR=uploads
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

3. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../fronendellorium
   npm install
   ```

4. **Create Demo User**
   ```bash
   cd backend
   npm run create-demo-user
   ```

### Running the Application

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Backend will run on `http://localhost:5001`

2. **Start Frontend Development Server**
   ```bash
   cd fronendellorium
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 🎨 AI Image Generation

The platform now supports AI-powered image generation using OpenAI's DALL-E 3:

### Features
- **Context-Aware Generation**: Images are generated based on website content and post settings
- **Platform Optimization**: Images tailored for specific social media platforms
- **Style Customization**: Automatic style adjustments based on tone and post type
- **High Quality**: DALL-E 3 generates high-resolution, professional images
- **Local Storage**: Generated images are optionally saved locally for faster access

### Usage
1. Enable "Generate Image" option in the post creation flow
2. The system will automatically enhance the AI-generated image prompt
3. View the generated image alongside your post content
4. Images are displayed in the post results and saved to the database

### Configuration
- Set `OPENAI_API_KEY` in your environment variables
- Image generation is optional and gracefully handles API failures
- Generated images are saved in `backend/uploads/generated-images/`

## 🔐 Authentication

### Demo Account
- **Email**: demo@ellorium.com
- **Password**: demo123

### Registration Flow
```javascript
// Example registration
const response = await fetch('http://localhost:5001/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: 'securepassword',
    companyName: 'Optional Company'
  })
});
```

### Creating Posts with Image Generation
```javascript
// Example post creation with image generation
const formData = new FormData();
formData.append('websiteUrl', 'https://example.com');
formData.append('logo', logoFile);
formData.append('postType', 'promotional');
formData.append('platform', 'instagram');
formData.append('generateImage', 'true'); // Enable image generation

const postResponse = await fetch('http://localhost:5001/api/posts/create', {
  method: 'POST',
  body: formData,
  headers: {
    'Authorization': `Bearer ${userToken}`
  }
});
```

## 🌐 API Endpoints

### Authentication Routes
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)
- `PUT /api/auth/change-password` - Change password (protected)
- `POST /api/auth/logout` - User logout (protected)
- `POST /api/auth/refresh-token` - Refresh JWT token

### Post Management Routes
- `POST /api/posts/create` - Create AI-generated post with optional image (optional auth)
- `GET /api/posts` - Get user's posts (protected)
- `GET /api/posts/:postId` - Get specific post (protected)
- `PUT /api/posts/:postId` - Update post status (protected)
- `DELETE /api/posts/:postId` - Delete post (protected)

### Utility Routes
- `POST /api/posts/analyze-website` - Analyze website content (public)
- `POST /api/posts/suggestions` - Get AI suggestions (public)
- `POST /api/posts/sentiment` - Analyze content sentiment (public)
- `GET /health` - Server health check

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: API request throttling
- **CORS Protection**: Cross-origin request security
- **Helmet Security**: HTTP headers protection
- **Input Validation**: Request data validation
- **File Upload Security**: Size and type restrictions
- **API Key Security**: Secure handling of AI service credentials

## 🎨 UI/UX Features

- **Dark Theme**: Modern dark interface
- **Glassmorphism**: Frosted glass effects
- **Responsive Design**: Mobile-first approach
- **Interactive Elements**: Hover effects and animations
- **Loading States**: User feedback during operations
- **Error Handling**: User-friendly error messages
- **Form Validation**: Real-time input validation
- **Image Display**: Elegant generated image presentation

## 🚀 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set production environment variables (including OPENAI_API_KEY)
3. Deploy to your preferred platform (Heroku, Vercel, AWS, etc.)

### Frontend Deployment
1. Update API base URL in `src/contexts/AuthContext.tsx`
2. Build the application: `npm run build`
3. Deploy the `dist` folder to your hosting provider

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support, email support@ellorium.com or create an issue in the repository.

---

**Built with ❤️ by the Ellorium Team** 

# Ellorium Backend

A powerful Node.js backend service for AI-powered social media content generation.

## Features

- 🤖 AI-powered post generation using Google Gemini
- 🎨 **NEW: GPT-Image-1 powered Instagram poster creation**
- 📊 Website content analysis and scraping
- 👥 User authentication and authorization
- 📱 Multi-platform content optimization (Instagram, Facebook, Twitter, LinkedIn)
- 🔒 Secure file uploads and storage

## New Enhanced Instagram Features

### 🎯 Instagram Template System
The system now includes 5 professional Instagram poster templates:
- **Business Quote**: Professional business quotes with modern typography
- **Product Showcase**: Clean product showcases with lifestyle elements  
- **Motivational Post**: Inspiring motivational content with visual impact
- **Event Announcement**: Eye-catching event promotion designs
- **Educational Content**: Clean educational infographic style

### 🎨 Enhanced Image Generation
- **Model**: Currently uses DALL-E 3 with Instagram optimizations (ready to upgrade to GPT-Image-1 when available)
- **GPT-4o Analysis**: Uses GPT-4o to analyze and improve DALL-E generated images
- **Refined Workflow**: DALL-E + GPT-4o refinement for perfect image quality
- **Instagram Optimization**: Specialized prompts for Instagram-ready content
- **Template System**: Predefined templates for consistent branding
- **Sample-Based Generation**: Create new posters based on previous designs
- **Easy Model Switching**: Ready to switch to GPT-Image-1 when it becomes available

### 🚀 API Endpoints

#### Get Available Templates
```bash
GET /api/posts/instagram/templates
```

#### Create Instagram Poster from Template (Standard)
```bash
POST /api/posts/instagram/poster
Content-Type: application/json

{
  "templateName": "Business Quote",
  "variables": {
    "text": "Success is not final, failure is not fatal",
    "colors": "blue and gold gradient",
    "brand_colors": "#1E40AF, #F59E0B"
  },
  "customizations": {
    "size": "1024x1024",
    "quality": "hd"
  }
}
```

#### Create Refined Instagram Poster (DALL-E + GPT-4o Workflow) ⭐
```bash
POST /api/posts/instagram/poster-refined
Content-Type: application/json

{
  "templateName": "Business Quote",
  "variables": {
    "text": "Innovation distinguishes between a leader and a follower",
    "colors": "professional navy and gold"
  },
  "customizations": {
    "size": "1024x1024",
    "quality": "hd"
  }
}
```

This endpoint:
1. Generates an initial image with DALL-E 3
2. Analyzes the image with GPT-4o for improvements
3. Creates a refined version with enhanced prompts
4. Returns both original and refined images with analysis

#### Create Instagram Poster from Sample
```bash
POST /api/posts/instagram/from-sample
Content-Type: application/json

{
  "sampleDescription": "A clean minimalist Instagram post with a blue gradient background, white text in modern sans-serif font, and a subtle geometric pattern",
  "newContent": {
    "text": "New motivational message here",
    "theme": "productivity",
    "colors": "blue and white"
  },
  "style": "maintain the same minimalist aesthetic but make it more energetic"
}
```

### 🔄 Upgrading to GPT-Image-1
When GPT-Image-1 becomes available, simply change `USE_GPT_IMAGE_1 = false` to `USE_GPT_IMAGE_1 = true` in `backend/src/services/imageGenerationService.ts`.

### 📝 Usage Examples

#### Example 1: Business Quote Poster
```javascript
const response = await fetch('/api/posts/instagram/poster', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    templateName: 'Business Quote',
    variables: {
      text: 'Innovation distinguishes between a leader and a follower',
      colors: 'corporate blue and silver',
      brand_colors: '#1E40AF'
    }
  })
});
```

#### Example 2: Product Showcase
```javascript
const response = await fetch('/api/posts/instagram/poster', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    templateName: 'Product Showcase',
    variables: {
      product: 'premium wireless headphones',
      brand_colors: 'matte black and gold accents'
    }
  })
});
```

#### Example 3: From Sample Style
```javascript
const response = await fetch('/api/posts/instagram/from-sample', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sampleDescription: 'A vibrant Instagram story with neon colors, bold typography, and a tech startup vibe',
    newContent: {
      headline: 'Launch Week is Here!',
      message: 'Join us for exclusive early access',
      event_date: 'March 15-22, 2024'
    }
  })
});
```

#### Example 4: Refined Workflow with GPT-4o Analysis ⭐
```javascript
const response = await fetch('/api/posts/instagram/poster-refined', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    templateName: 'Business Quote',
    variables: {
      text: 'The future of AI is here',
      colors: 'deep blue and electric cyan'
    }
  })
});

// Response includes:
// - originalImage: DALL-E generated version
// - refinedImage: GPT-4o improved version  
// - improvementAnalysis: GPT-4o's suggestions
// - originalPath & refinedPath: local file paths
```

## Environment Variables

Make sure to set these environment variables:

```env
# OpenAI Configuration (for DALL-E 3, ready for GPT-Image-1)
OPENAI_API_KEY=your_openai_api_key_here

# Google Gemini Configuration (for text generation)
GEMINI_API_KEY=your_gemini_api_key_here

# MongoDB
MONGODB_URI=mongodb://localhost:27017/ellorium

# JWT
JWT_SECRET=your-secret-key

# Server
PORT=5001
NODE_ENV=development
```

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Start the server**
   ```bash
   npm run dev
   ```

4. **Test Instagram Templates**
   ```bash
   # Get available templates
   curl http://localhost:5001/api/posts/instagram/templates
   
   # Create a business quote poster
   curl -X POST http://localhost:5001/api/posts/instagram/poster \
     -H "Content-Type: application/json" \
     -d '{
       "templateName": "Business Quote",
       "variables": {
         "text": "The future belongs to those who believe in the beauty of their dreams",
         "colors": "sunset orange and deep purple"
       }
     }'
   ```

## 🚨 Important Notes

- **Current Model**: Using DALL-E 3 with Instagram optimizations for superior image quality
- **GPT-4o Integration**: New refined workflow uses GPT-4o to analyze and improve DALL-E images
- **Dual Output**: Refined workflow provides both original and improved versions
- **Image Analysis**: GPT-4o provides detailed analysis and improvement suggestions
- **Template Customization**: All templates are fully customizable through the variables system
- **Future-Proof**: Ready to leverage GPT-Image-1's superior text rendering when released

## API Documentation

The server provides comprehensive API documentation through the health endpoints:
- Posts service: `GET /api/posts/health`
- Authentication: `GET /api/auth/health`
- Main service: `GET /health` 