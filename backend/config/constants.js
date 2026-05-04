// Configuration and constants for the backend

module.exports = {
  // Server configuration
  PORT: process.env.PORT || 3001,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // API configuration
  API_VERSION: 'v1',
  API_PREFIX: '/api/v1',

  // Flow configuration
  FLOW_STEPS: {
    STEP_1: 'ageRange',
    STEP_2: 'goalSelection',
    STEP_3: 'preferences',
    STEP_4: 'additionalInfo',
    STEP_5: 'summary',
  },

  TOTAL_STEPS: 5,

  // Age range options
  AGE_RANGES: ['13-17', '18-25', '26-35', '36-45', '45+'],

  // Goal options
  GOALS: ['Fitness', 'Nutrition', 'Mental Health', 'Learning', 'Other'],

  // Preferences options
  PREFERENCES: ['Daily Reminders', 'Weekly Reports', 'Community Support', 'Personalized Tips'],

  // Validation messages
  VALIDATION_MESSAGES: {
    REQUIRED_FIELD: 'This field is required',
    INVALID_STEP: 'Invalid step number',
    INVALID_CHOICE: 'Invalid choice for this field',
    MISSING_PROGRESS_ID: 'Progress ID is required',
  },

  // Error codes
  ERROR_CODES: {
    BAD_REQUEST: 'BAD_REQUEST',
    NOT_FOUND: 'NOT_FOUND',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    SERVER_ERROR: 'SERVER_ERROR',
  },

  // Storage
  DATA_DIR: 'data',
  PROGRESS_FILE: 'progress.json',
};
