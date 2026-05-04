// Helper utility functions

const crypto = require('crypto');
const constants = require('../config/constants');

class Helper {
  // Generate a unique progress ID
  static generateProgressId() {
    return crypto.randomUUID();
  }

  // Format success response
  static successResponse(data, message = 'Success') {
    return {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
  }

  // Format error response
  static errorResponse(error, code = constants.ERROR_CODES.SERVER_ERROR) {
    return {
      success: false,
      error: {
        code,
        message: error.message || error,
        timestamp: new Date().toISOString(),
      },
    };
  }

  // Check if step is conditional (shows additional step based on input)
  static shouldShowConditionalStep(currentStep, userResponses) {
    // Example: Show step 5 (additional) only if user selects "Other" in goals
    if (currentStep === 3) {
      const goals = userResponses?.steps?.step2?.goals;
      return Array.isArray(goals) && goals.includes('Other');
    }
    return false;
  }

  // Calculate progress percentage
  static calculateProgressPercentage(currentStep, totalSteps) {
    return Math.round((currentStep / totalSteps) * 100);
  }

  // Validate email (if needed for additional info)
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Get next step based on user responses
  static getNextStep(currentStep, userResponses) {
    const hasConditionalStep = this.shouldShowConditionalStep(currentStep, userResponses);

    if (currentStep === 3 && hasConditionalStep) {
      return 4; // Show additional step
    }

    if (currentStep === 4) {
      return 5; // Summary
    }

    return currentStep + 1;
  }

  // Get previous step
  static getPreviousStep(currentStep) {
    return Math.max(1, currentStep - 1);
  }

  // Check if flow is complete
  static isFlowComplete(currentStep, progressData) {
    if (currentStep < constants.TOTAL_STEPS) {
      return false;
    }

    // Validate all required fields are filled
    return (
      progressData.steps?.step1?.ageRange &&
      progressData.steps?.step2?.goals &&
      progressData.steps?.step3?.preferences
    );
  }

  // Clean progress data (remove sensitive info if needed)
  static cleanProgressData(progressData) {
    const cleaned = { ...progressData };
    // Remove temporary fields if any
    return cleaned;
  }
}

module.exports = Helper;
