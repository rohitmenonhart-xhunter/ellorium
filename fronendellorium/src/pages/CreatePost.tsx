import React, { useState } from 'react';
import { Upload, Globe, Image, Hash, Send, ArrowLeft, ArrowRight, Target, Megaphone, Users, Palette, Sparkles } from 'lucide-react';
import axios from 'axios';

interface PostSettings {
  websiteUrl: string;
  postType: string;
  platform: string;
  tone: string;
  targetAudience: string;
  generateImage: boolean;
}

interface GeneratedContent {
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
    localPath?: string;
  };
}

const CreatePost: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [settings, setSettings] = useState<PostSettings>({
    websiteUrl: '',
    postType: 'promotional',
    platform: 'instagram',
    tone: 'professional',
    targetAudience: '',
    generateImage: true
  });
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string>('');

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        setError('Only JPEG, PNG, and GIF files are allowed');
        return;
      }

      setLogoFile(file);
      const reader = new FileReader();
      reader.onload = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleGeneratePost = async () => {
    if (!settings.websiteUrl || !settings.targetAudience) {
      setError('Please fill in all required fields');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('websiteUrl', settings.websiteUrl);
      formData.append('postType', settings.postType);
      formData.append('platform', settings.platform);
      formData.append('tone', settings.tone);
      formData.append('targetAudience', settings.targetAudience);
      formData.append('generateImage', settings.generateImage.toString());
      
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      const response = await axios.post('http://localhost:5001/api/posts/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        console.log('Post generation response:', response.data.data);
        console.log('Generated image data:', response.data.data.generatedImage);
        setGeneratedContent(response.data.data);
        setCurrentStep(3);
      } else {
        setError(response.data.message || 'Failed to generate post');
      }
    } catch (error: any) {
      setError(error.response?.data?.message || 'An error occurred while generating the post');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-[#D40448] to-[#FF1744] rounded-full flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Upload Your Logo</h2>
        <p className="text-gray-400">Add your brand logo to get started (optional)</p>
      </div>

      <div className="max-w-md mx-auto">
        <div className="border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-[#D40448] transition-colors">
          {logoPreview ? (
            <div className="space-y-4">
              <img src={logoPreview} alt="Logo preview" className="w-32 h-32 object-contain mx-auto rounded-lg" />
              <p className="text-sm text-gray-400">{logoFile?.name}</p>
              <button
                onClick={() => {
                  setLogoFile(null);
                  setLogoPreview('');
                }}
                className="text-[#D40448] hover:text-[#FF1744] text-sm"
              >
                Remove logo
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="w-12 h-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-white font-semibold mb-1">Drop your logo here</p>
                <p className="text-gray-400 text-sm">PNG, JPG, GIF up to 10MB</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                id="logo-upload"
              />
              <label
                htmlFor="logo-upload"
                className="inline-block bg-[#D40448] hover:bg-[#FF1744] text-white px-6 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Choose File
              </label>
            </div>
          )}
        </div>
        
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setCurrentStep(2)}
            className="bg-gradient-to-r from-[#D40448] to-[#FF1744] text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
          >
            <span>Continue</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-[#D40448] to-[#FF1744] rounded-full flex items-center justify-center mx-auto mb-4">
          <Globe className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Website & Settings</h2>
        <p className="text-gray-400">Tell us about your product and preferences</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Website URL */}
        <div>
          <label className="block text-white font-semibold mb-3">
            <Globe className="inline w-5 h-5 mr-2" />
            Website URL *
          </label>
          <input
            type="url"
            value={settings.websiteUrl}
            onChange={(e) => setSettings({ ...settings, websiteUrl: e.target.value })}
            placeholder="https://your-website.com"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#D40448]"
            required
          />
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-white font-semibold mb-3">
            <Users className="inline w-5 h-5 mr-2" />
            Target Audience *
          </label>
          <input
            type="text"
            value={settings.targetAudience}
            onChange={(e) => setSettings({ ...settings, targetAudience: e.target.value })}
            placeholder="e.g., Small business owners, Tech enthusiasts, Fashion lovers"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#D40448]"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Post Type */}
          <div>
            <label className="block text-white font-semibold mb-3">
              <Megaphone className="inline w-5 h-5 mr-2" />
              Post Type
            </label>
            <select
              value={settings.postType}
              onChange={(e) => setSettings({ ...settings, postType: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#D40448]"
            >
              <option value="promotional">Promotional</option>
              <option value="educational">Educational</option>
              <option value="engaging">Engaging</option>
              <option value="announcement">Announcement</option>
            </select>
          </div>

          {/* Platform */}
          <div>
            <label className="block text-white font-semibold mb-3">
              <Target className="inline w-5 h-5 mr-2" />
              Platform
            </label>
            <select
              value={settings.platform}
              onChange={(e) => setSettings({ ...settings, platform: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#D40448]"
            >
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="twitter">Twitter</option>
              <option value="linkedin">LinkedIn</option>
            </select>
          </div>
        </div>

        {/* Tone */}
        <div>
          <label className="block text-white font-semibold mb-3">
            <Palette className="inline w-5 h-5 mr-2" />
            Tone
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {['professional', 'casual', 'friendly', 'authoritative'].map((tone) => (
              <button
                key={tone}
                onClick={() => setSettings({ ...settings, tone })}
                className={`px-4 py-3 rounded-lg border transition-all capitalize ${
                  settings.tone === tone
                    ? 'bg-[#D40448] border-[#D40448] text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-[#D40448]'
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Image */}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="generate-image"
            checked={settings.generateImage}
            onChange={(e) => setSettings({ ...settings, generateImage: e.target.checked })}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="generate-image" className="text-white text-sm">
            <Sparkles className="inline w-4 h-4 mr-1 text-blue-400" />
            Generate Image
          </label>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <button
            onClick={() => setCurrentStep(1)}
            className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          
          <button
            onClick={handleGeneratePost}
            disabled={isGenerating || !settings.websiteUrl || !settings.targetAudience}
            className="bg-gradient-to-r from-[#D40448] to-[#FF1744] text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Generating...</span>
              </>
            ) : (
              <>
                <span>Generate Post</span>
                <Send className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Hash className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your AI-Generated Post</h2>
        <p className="text-gray-400">Copy and customize your content</p>
      </div>

      {generatedContent && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Caption */}
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Image className="w-5 h-5 mr-2 text-[#D40448]" />
                Caption
              </h3>
              <button
                onClick={() => copyToClipboard(generatedContent.caption)}
                className="bg-[#D40448] hover:bg-[#FF1744] text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Copy
              </button>
            </div>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{generatedContent.caption}</p>
          </div>

          {/* Hashtags */}
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Hash className="w-5 h-5 mr-2 text-[#D40448]" />
                Hashtags
              </h3>
              <button
                onClick={() => copyToClipboard(generatedContent.hashtags.join(' '))}
                className="bg-[#D40448] hover:bg-[#FF1744] text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Copy All
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {generatedContent.hashtags.map((tag, index) => (
                <span
                  key={index}
                  className="bg-[#D40448]/20 text-[#FF1744] px-3 py-1 rounded-full text-sm cursor-pointer hover:bg-[#D40448]/30 transition-colors"
                  onClick={() => copyToClipboard(tag)}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Image Prompt */}
            <div className="bg-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-3">Image Prompt</h3>
              <p className="text-gray-300 text-sm leading-relaxed">{generatedContent.suggestions.imagePrompt}</p>
            </div>

            {/* Best Posting Times */}
            <div className="bg-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-3">Best Posting Times</h3>
              <ul className="space-y-1">
                {generatedContent.suggestions.bestPostingTimes.map((time, index) => (
                  <li key={index} className="text-gray-300 text-sm">• {time}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Engagement Tips */}
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-3">Engagement Tips</h3>
            <ul className="space-y-2">
              {generatedContent.suggestions.engagementTips.map((tip, index) => (
                <li key={index} className="text-gray-300 text-sm flex items-start">
                  <span className="text-[#D40448] mr-2">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Generated Image Section */}
          {settings.generateImage && (
            <div className="bg-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-3 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-blue-400" />
                Generated Image
              </h3>
              
              {generatedContent.generatedImage ? (
                <div>
                  <img 
                    src={generatedContent.generatedImage.url} 
                    alt="AI Generated" 
                    className="w-full h-auto rounded-lg mb-3 shadow-lg"
                    onError={(e) => {
                      console.error('Failed to load generated image:', generatedContent.generatedImage?.url);
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="text-gray-300 text-sm space-y-1">
                    <p><strong>Prompt:</strong> {generatedContent.generatedImage.prompt}</p>
                    {generatedContent.generatedImage.localPath && (
                      <p><strong>Saved:</strong> Image saved locally for faster access</p>
                    )}
                  </div>
                  <button
                    onClick={() => window.open(generatedContent.generatedImage?.url, '_blank')}
                    className="mt-3 bg-[#D40448] hover:bg-[#FF1744] text-white px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    Open Full Size
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Image className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-400 text-sm mb-2">Image generation was not available</p>
                  <p className="text-gray-500 text-xs">
                    This could be due to missing API configuration or a temporary issue
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-center pt-6">
            <button
              onClick={() => {
                setCurrentStep(1);
                setGeneratedContent(null);
                setLogoFile(null);
                setLogoPreview('');
                setSettings({
                  websiteUrl: '',
                  postType: 'promotional',
                  platform: 'instagram',
                  tone: 'professional',
                  targetAudience: '',
                  generateImage: true
                });
              }}
              className="bg-gradient-to-r from-[#D40448] to-[#FF1744] text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Create Another Post
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4 mb-4">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  currentStep >= step
                    ? 'bg-gradient-to-br from-[#D40448] to-[#FF1744] text-white'
                    : 'bg-gray-700 text-gray-400'
                }`}
              >
                {step}
              </div>
            ))}
          </div>
          <div className="flex justify-center space-x-4 text-sm">
            <span className={currentStep >= 1 ? 'text-white' : 'text-gray-500'}>Upload Logo</span>
            <span className={currentStep >= 2 ? 'text-white' : 'text-gray-500'}>Website & Settings</span>
            <span className={currentStep >= 3 ? 'text-white' : 'text-gray-500'}>Generated Content</span>
          </div>
        </div>

        {/* Step Content */}
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </div>
    </div>
  );
};

export default CreatePost; 