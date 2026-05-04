// Validation utilities for the flow

const constants = require('../config/constants');

class Validator {
  static validateStepNumber(step) {
    const stepNum = parseInt(step, 10);
    return stepNum >= 1 && stepNum <= constants.TOTAL_STEPS;
  }

  static validateAgeRange(ageRange) {
    return constants.AGE_RANGES.includes(ageRange);
  }

  static validateGoal(goal) {
    return Array.isArray(goal)
      ? goal.every(g => constants.GOALS.includes(g))
      : constants.GOALS.includes(goal);
  }

  static validatePreferences(preferences) {
    return Array.isArray(preferences)
      ? preferences.every(p => constants.PREFERENCES.includes(p))
      : constants.PREFERENCES.includes(preferences);
  }

  static validateProgressPayload(data) {
    const errors = [];

    if (!data) {
      errors.push('Progress data is required');
      return { isValid: false, errors };
    }

    // Validate progress ID if present
    if (data.progressId && typeof data.progressId !== 'string') {
      errors.push('Progress ID must be a string');
    }

    // Validate current step
    if (data.currentStep && !this.validateStepNumber(data.currentStep)) {
      errors.push('Invalid current step number');
    }

    // Validate individual steps data
    if (data.steps && typeof data.steps === 'object') {
      // Validate step 1 - Age Range
      if (data.steps.step1 && !this.validateAgeRange(data.steps.step1.ageRange)) {
        errors.push('Invalid age range');
      }

      // Validate step 2 - Goal Selection
      if (data.steps.step2 && !this.validateGoal(data.steps.step2.goals)) {
        errors.push('Invalid goal selection');
      }

      // Validate step 3 - Preferences
      if (data.steps.step3 && !this.validatePreferences(data.steps.step3.preferences)) {
        errors.push('Invalid preferences');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  static validateRequiredFields(step, data) {
    const errors = [];

    switch (step) {
      case 1:
        if (!data.ageRange) {
          errors.push('Age range is required');
        }
        break;
      case 2:
        if (!data.goals || (Array.isArray(data.goals) && data.goals.length === 0)) {
          errors.push('At least one goal must be selected');
        }
        break;
      case 3:
        if (!data.preferences || (Array.isArray(data.preferences) && data.preferences.length === 0)) {
          errors.push('At least one preference must be selected');
        }
        break;
      case 4:
        if (!data.additionalInfo) {
          errors.push('Additional information is required');
        }
        break;
      default:
        break;
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

module.exports = Validator;
