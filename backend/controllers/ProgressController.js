// Progress Controller - handles all progress-related operations

const StorageManager = require('../utils/storage');
const Validator = require('../utils/validators');
const Helper = require('../utils/helpers');
const ProgressModel = require('../models/ProgressModel');
const constants = require('../config/constants');

class ProgressController {
  // POST /progress - Save or create new progress
  static async saveProgress(req, res, next) {
    try {
      const { progressId: existingId, ...progressData } = req.body;

      // Generate new ID if not provided
      const progressId = existingId || Helper.generateProgressId();

      // Validate progress payload
      const validation = Validator.validateProgressPayload(progressData);
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.VALIDATION_ERROR,
            message: 'Validation failed',
            details: validation.errors,
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Create or update progress
      const progress = new ProgressModel(progressId, progressData);
      const savedProgress = await StorageManager.saveProgress(progressId, progress.toJSON());

      res.status(200).json({
        success: true,
        message: 'Progress saved successfully',
        data: savedProgress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /progress/:progressId - Retrieve user progress
  static async getProgress(req, res, next) {
    try {
      const progressId = req.params.progressId;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const progress = await StorageManager.readProgress(progressId);

      if (!progress) {
        return res.status(404).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.NOT_FOUND,
            message: 'Progress not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      res.status(200).json({
        success: true,
        message: 'Progress retrieved successfully',
        data: progress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /progress/:progressId/step - Update specific step
  static async updateStep(req, res, next) {
    try {
      const { progressId } = req.params;
      const { stepNumber, stepData } = req.body;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (!stepNumber || !stepData) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Step number and step data are required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Validate step number
      if (!Validator.validateStepNumber(stepNumber)) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid step number',
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Validate required fields for the step
      const fieldValidation = Validator.validateRequiredFields(stepNumber, stepData);
      if (!fieldValidation.isValid) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.VALIDATION_ERROR,
            message: 'Validation failed',
            details: fieldValidation.errors,
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Get existing progress or create new
      let progress = await StorageManager.readProgress(progressId);
      if (!progress) {
        progress = new ProgressModel(progressId).toJSON();
      } else {
        progress = new ProgressModel(progressId, progress);
      }

      // Update the step
      const progressModel = new ProgressModel(progressId, progress);
      progressModel.updateStep(stepNumber, stepData);
      progressModel.currentStep = Math.max(progressModel.currentStep, stepNumber);

      // Save updated progress
      const savedProgress = await StorageManager.saveProgress(progressId, progressModel.toJSON());

      res.status(200).json({
        success: true,
        message: `Step ${stepNumber} updated successfully`,
        data: savedProgress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /progress/:progressId/next - Move to next step
  static async nextStep(req, res, next) {
    try {
      const { progressId } = req.params;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      let progress = await StorageManager.readProgress(progressId);
      if (!progress) {
        return res.status(404).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.NOT_FOUND,
            message: 'Progress not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const progressModel = new ProgressModel(progressId, progress);
      const nextStepNum = Helper.getNextStep(progressModel.currentStep, progressModel.steps);

      progressModel.currentStep = nextStepNum;

      if (nextStepNum >= constants.TOTAL_STEPS) {
        progressModel.markCompleted();
      }

      const savedProgress = await StorageManager.saveProgress(progressId, progressModel.toJSON());

      res.status(200).json({
        success: true,
        message: `Moved to step ${nextStepNum}`,
        data: savedProgress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /progress/:progressId/previous - Move to previous step
  static async previousStep(req, res, next) {
    try {
      const { progressId } = req.params;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      let progress = await StorageManager.readProgress(progressId);
      if (!progress) {
        return res.status(404).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.NOT_FOUND,
            message: 'Progress not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const progressModel = new ProgressModel(progressId, progress);
      const prevStepNum = Helper.getPreviousStep(progressModel.currentStep);

      progressModel.currentStep = prevStepNum;
      progressModel.isCompleted = false;

      const savedProgress = await StorageManager.saveProgress(progressId, progressModel.toJSON());

      res.status(200).json({
        success: true,
        message: `Moved to step ${prevStepNum}`,
        data: savedProgress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /progress/:progressId/summary - Get summary of all responses
  static async getSummary(req, res, next) {
    try {
      const { progressId } = req.params;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const progress = await StorageManager.readProgress(progressId);
      if (!progress) {
        return res.status(404).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.NOT_FOUND,
            message: 'Progress not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const progressModel = new ProgressModel(progressId, progress);
      const summary = progressModel.getSummary();

      res.status(200).json({
        success: true,
        message: 'Summary retrieved successfully',
        data: {
          ...progress,
          summary,
          progressPercentage: Helper.calculateProgressPercentage(progress.currentStep, constants.TOTAL_STEPS),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /progress/:progressId/reset - Reset progress to beginning
  static async resetProgress(req, res, next) {
    try {
      const { progressId } = req.params;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      let progress = await StorageManager.readProgress(progressId);
      if (!progress) {
        return res.status(404).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.NOT_FOUND,
            message: 'Progress not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const progressModel = new ProgressModel(progressId, progress);
      progressModel.reset();

      const savedProgress = await StorageManager.saveProgress(progressId, progressModel.toJSON());

      res.status(200).json({
        success: true,
        message: 'Progress reset successfully',
        data: savedProgress,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /progress/:progressId - Delete progress record
  static async deleteProgress(req, res, next) {
    try {
      const { progressId } = req.params;

      if (!progressId) {
        return res.status(400).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.BAD_REQUEST,
            message: 'Progress ID is required',
            timestamp: new Date().toISOString(),
          },
        });
      }

      const deleted = await StorageManager.deleteProgress(progressId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: {
            code: constants.ERROR_CODES.NOT_FOUND,
            message: 'Progress not found',
            timestamp: new Date().toISOString(),
          },
        });
      }

      res.status(200).json({
        success: true,
        message: 'Progress deleted successfully',
        data: { progressId },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ProgressController;
