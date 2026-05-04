// Progress Routes - API endpoints for flow progress

const express = require('express');
const ProgressController = require('../controllers/ProgressController');
const FlowSessionController = require('../controllers/FlowSessionController');
const router = express.Router();

// GET /api/v1/progress — retrieve saved flow for client (query: clientId)
router.get('/', FlowSessionController.get);

// POST /api/v1/progress — Expo app uses { clientId, progress }; legacy uses flat body
function postProgressRouter(req, res, next) {
  if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'progress')) {
    return FlowSessionController.save(req, res, next);
  }
  return ProgressController.saveProgress(req, res, next);
}

router.post('/', postProgressRouter);

// GET /api/v1/progress/:progressId - Retrieve progress by ID
router.get('/:progressId', ProgressController.getProgress);

// POST /api/v1/progress/:progressId/step - Update specific step
router.post('/:progressId/step', ProgressController.updateStep);

// POST /api/v1/progress/:progressId/next - Move to next step
router.post('/:progressId/next', ProgressController.nextStep);

// POST /api/v1/progress/:progressId/previous - Move to previous step
router.post('/:progressId/previous', ProgressController.previousStep);

// GET /api/v1/progress/:progressId/summary - Get progress summary
router.get('/:progressId/summary', ProgressController.getSummary);

// POST /api/v1/progress/:progressId/reset - Reset progress
router.post('/:progressId/reset', ProgressController.resetProgress);

// DELETE /api/v1/progress/:progressId - Delete progress
router.delete('/:progressId', ProgressController.deleteProgress);

module.exports = router;
