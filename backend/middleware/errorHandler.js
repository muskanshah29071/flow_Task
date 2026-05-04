// Error handling middleware

const constants = require('../config/constants');
const Helper = require('../utils/helpers');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  let statusCode = 500;
  let errorCode = constants.ERROR_CODES.SERVER_ERROR;

  if (err.statusCode) {
    statusCode = err.statusCode;
  }

  if (err.errorCode) {
    errorCode = err.errorCode;
  }

  const response = {
    success: false,
    error: {
      code: errorCode,
      message: err.message || 'An internal server error occurred',
      timestamp: new Date().toISOString(),
    },
  };

  if (constants.NODE_ENV === 'development') {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
