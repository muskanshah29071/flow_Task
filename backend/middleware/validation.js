// Request validation middleware

const constants = require('../config/constants');

// Middleware to validate request body exists
const validateRequestBody = (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: constants.ERROR_CODES.BAD_REQUEST,
        message: 'Request body is required',
        timestamp: new Date().toISOString(),
      },
    });
  }
  next();
};

// Middleware to validate progressId in request
const validateProgressId = (req, res, next) => {
  const progressId = req.body.progressId || req.params.progressId || req.query.progressId;

  if (!progressId || typeof progressId !== 'string') {
    return res.status(400).json({
      success: false,
      error: {
        code: constants.ERROR_CODES.BAD_REQUEST,
        message: 'Progress ID is required and must be a string',
        timestamp: new Date().toISOString(),
      },
    });
  }

  req.progressId = progressId;
  next();
};

module.exports = {
  validateRequestBody,
  validateProgressId,
};
