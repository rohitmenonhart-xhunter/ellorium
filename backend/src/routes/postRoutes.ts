import { Router } from 'express';
import { postController } from '../controllers/postController';
import { uploadLogo, handleUploadError } from '../middleware/upload';
import { authenticateToken, authenticateOptional } from '../middleware/auth';

const router = Router();

// Public routes (no authentication required)
router.post('/analyze-website', postController.analyzeWebsite.bind(postController));
router.post('/suggestions', postController.getPostSuggestions.bind(postController));
router.post('/sentiment', postController.analyzePostSentiment.bind(postController));

// Instagram template routes (public for now, can be protected if needed)
router.get('/instagram/templates', postController.getInstagramTemplates.bind(postController));
router.post('/instagram/poster', postController.createInstagramPoster.bind(postController));
router.post('/instagram/poster-refined', postController.createRefinedInstagramPoster.bind(postController));
router.post('/instagram/from-sample', postController.createFromSample.bind(postController));

// Routes with optional authentication (works with or without login)
router.post(
  '/create',
  authenticateOptional, // Optional auth - saves to DB if logged in
  uploadLogo.single('logo'),
  handleUploadError,
  postController.createPost.bind(postController)
);

// Protected routes (authentication required)
router.use(authenticateToken); // Apply authentication to all routes below

router.get('/', postController.getUserPosts.bind(postController));
router.get('/:postId', postController.getPost.bind(postController));
router.put('/:postId', postController.updatePost.bind(postController));
router.delete('/:id', postController.deletePost.bind(postController));

// Health check for posts service
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Posts service is healthy',
    timestamp: new Date().toISOString(),
    user: req.user ? {
      id: req.user._id,
      email: req.user.email,
      name: req.user.getFullName()
    } : null,
    endpoints: [
      'POST /api/posts/create (optional auth)',
      'POST /api/posts/analyze-website (public)',
      'POST /api/posts/suggestions (public)',
      'POST /api/posts/sentiment (public)',
      'GET /api/posts/instagram/templates (public)',
      'POST /api/posts/instagram/poster (public)',
      'POST /api/posts/instagram/poster-refined (public) - DALL-E + GPT-4o workflow',
      'POST /api/posts/instagram/from-sample (public)',
      'GET /api/posts (protected)',
      'GET /api/posts/:postId (protected)',
      'PUT /api/posts/:postId (protected)',
      'DELETE /api/posts/:postId (protected)'
    ]
  });
});

export default router; 