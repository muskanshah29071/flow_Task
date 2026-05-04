// Health Check Routes - Simple endpoints for checking server status

const express = require('express');
const router = express.Router();

// GET /api/v1/health - Check server health
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

module.exports = router;
