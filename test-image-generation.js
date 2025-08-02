const axios = require('axios');

async function testImageGeneration() {
  console.log('🧪 Testing Ellorium Image Generation API');
  console.log('=======================================');
  
  try {
    const formData = new FormData();
    formData.append('websiteUrl', 'https://example.com');
    formData.append('postType', 'promotional');
    formData.append('platform', 'instagram');
    formData.append('tone', 'professional');
    formData.append('targetAudience', 'tech enthusiasts');
    formData.append('generateImage', 'true');

    console.log('🚀 Sending test request...');
    
    const response = await axios.post('http://localhost:5001/api/posts/create', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000 // 60 second timeout
    });

    console.log('✅ Response received!');
    console.log('📊 Success:', response.data.success);
    console.log('💬 Message:', response.data.message);
    console.log('🎨 Image generated:', !!response.data.data.generatedImage);
    
    if (response.data.data.generatedImage) {
      console.log('🔗 Image URL:', response.data.data.generatedImage.url);
      console.log('📝 Prompt:', response.data.data.generatedImage.prompt);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('📄 Response:', error.response.data);
    }
  }
}

// Run the test
testImageGeneration(); 