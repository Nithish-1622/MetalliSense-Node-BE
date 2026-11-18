const express = require('express');
const aiController = require('../controllers/aiController');
const multer = require('multer');
const AppError = require('../utils/AppError');
const {
  protect,
  optionalAuth,
} = require('../middleware/firebaseAuthMiddleware');

const voiceUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith('audio/')) {
      callback(null, true);
    } else {
      callback(new AppError('Only audio files are accepted', 400));
    }
  },
});

const handleVoiceUpload = (req, res, next) => {
  voiceUpload.single('audio')(req, res, (error) => {
    if (!error) return next();

    const statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    next(new AppError(error.message, statusCode));
  });
};

const router = express.Router();

// AI service health check (public)
router.get('/health', aiController.getAIServiceHealth);

// Individual AI analysis (requires authentication)
router.post('/individual/analyze', protect, aiController.analyzeIndividual);

// Agent-based AI analysis (requires authentication)
router.post('/agent/analyze', protect, aiController.analyzeWithAgent);

// Anomaly prediction (requires authentication)
router.post('/anomaly/predict', protect, aiController.predictAnomaly);

// ============================================
// GEMINI AI EXPLANATION ROUTES
// ============================================

// Check Gemini service availability
router.get('/gemini/health', aiController.getGeminiHealth);

// Get comprehensive explanation for existing ML predictions
router.post('/explain', aiController.explainAnalysis);

// Complete analysis with Gemini explanation (generate synthetic + ML + explanation)
router.post('/analyze-with-explanation', aiController.analyzeWithExplanation);

// What-if analysis - answer operator questions about alternatives
router.post('/what-if', aiController.whatIfAnalysis);

// ============================================
// METALLISENSE AI COPILOT AND VOICE ROUTES
// ============================================

router.post('/copilot/explain', aiController.explainCopilot);
router.post('/copilot/chat', aiController.chatCopilot);
router.delete('/copilot/chat/history', aiController.clearCopilotHistory);
router.post(
  '/copilot/voice/transcribe',
  handleVoiceUpload,
  aiController.transcribeCopilot,
);
router.post('/copilot/voice/synthesize', aiController.synthesizeCopilot);
router.get('/copilot/voice/languages', aiController.getCopilotVoiceLanguages);

module.exports = router;
