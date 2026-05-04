// Progress Model - data structure for flow progress

const constants = require('../config/constants');

class ProgressModel {
  constructor(progressId, data = {}) {
    this.progressId = progressId;
    this.currentStep = data.currentStep || 1;
    this.isCompleted = data.isCompleted || false;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.resumedAt = data.resumedAt || null;

    // Initialize steps structure
    this.steps = data.steps || {
      step1: {
        ageRange: null,
      },
      step2: {
        goals: [],
      },
      step3: {
        preferences: [],
      },
      step4: {
        additionalInfo: '',
      },
      step5: {
        summary: null,
      },
    };
  }

  // Update progress for a specific step
  updateStep(stepNumber, stepData) {
    const stepKey = `step${stepNumber}`;
    if (this.steps[stepKey]) {
      this.steps[stepKey] = {
        ...this.steps[stepKey],
        ...stepData,
      };
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Move to next step
  nextStep() {
    if (this.currentStep < constants.TOTAL_STEPS) {
      this.currentStep += 1;
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Move to previous step
  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep -= 1;
      this.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Mark flow as completed
  markCompleted() {
    this.isCompleted = true;
    this.updatedAt = new Date().toISOString();
  }

  // Mark flow as resumed
  markResumed() {
    this.resumedAt = new Date().toISOString();
  }

  // Reset to beginning
  reset() {
    this.currentStep = 1;
    this.isCompleted = false;
    this.updatedAt = new Date().toISOString();
    this.steps = {
      step1: { ageRange: null },
      step2: { goals: [] },
      step3: { preferences: [] },
      step4: { additionalInfo: '' },
      step5: { summary: null },
    };
  }

  // Get summary of all responses
  getSummary() {
    return {
      ageRange: this.steps.step1.ageRange,
      goals: this.steps.step2.goals,
      preferences: this.steps.step3.preferences,
      additionalInfo: this.steps.step4.additionalInfo,
    };
  }

  // Serialize to JSON
  toJSON() {
    return {
      progressId: this.progressId,
      currentStep: this.currentStep,
      isCompleted: this.isCompleted,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      resumedAt: this.resumedAt,
      steps: this.steps,
    };
  }
}

module.exports = ProgressModel;
