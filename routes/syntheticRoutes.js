const express = require('express');
const syntheticController = require('../controllers/syntheticController');
const { protect } = require('../middleware/firebaseAuthMiddleware');

const router = express.Router();

// OPC status is public so the frontend can poll connection state without login
router.get('/opc-status', syntheticController.getOPCStatus);

// OPC connection routes (require authentication)
router.post('/opc-connect', protect, syntheticController.connectOPCClient);
router.post(
  '/opc-disconnect',
  protect,
  syntheticController.disconnectOPCClient,
);

// Synthetic reading generation (requires authentication)
router.post(
  '/generate-synthetic',
  protect,
  syntheticController.generateSyntheticReading,
);

module.exports = router;
