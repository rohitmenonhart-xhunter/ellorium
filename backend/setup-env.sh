#!/bin/bash

echo "🚀 Setting up Ellorium Backend Environment"
echo "=========================================="

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📄 Creating .env file from template..."
    cp env.example .env
    echo "✅ .env file created"
else
    echo "ℹ️  .env file already exists"
fi

echo ""
echo "🔧 Configuration needed:"
echo "1. MongoDB URI - Set MONGODB_URI in .env"
echo "2. Gemini API Key - Set GEMINI_API_KEY in .env" 
echo "3. OpenAI API Key - Set OPENAI_API_KEY in .env (for image generation)"
echo ""
echo "📝 Edit the .env file with your API keys:"
echo "   nano .env"
echo ""
echo "🎨 To enable image generation:"
echo "   - Get OpenAI API key from: https://platform.openai.com/"
echo "   - Add it to OPENAI_API_KEY in .env"
echo ""
echo "🚀 After configuration, run:"
echo "   npm run dev" 