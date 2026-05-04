// Backend Server - Main entry point

const express = require('express');
const cors = require('cors');
const constants = require('./config/constants');
const errorHandler = require('./middleware/errorHandler');
const FlowSessionController = require('./controllers/FlowSessionController');
const progressRoutes = require('./routes/progressRoutes');
const healthRoutes = require('./routes/healthRoutes');

const app = express();

// ==================== Middleware ====================
// Enable CORS
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ==================== Routes ====================
// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
});

// Assignment-style flow session: GET /progress, POST /progress (same as /api/v1/progress root)
app.get('/progress', FlowSessionController.get);
app.post('/progress', (req, res, next) => {
  if (req.body && Object.prototype.hasOwnProperty.call(req.body, 'progress')) {
    return FlowSessionController.save(req, res, next);
  }
  res.status(400).json({
    success: false,
    message: 'JSON body must include { clientId?, progress }',
    error: {
      code: constants.ERROR_CODES.BAD_REQUEST,
      message: 'JSON body must include { clientId?, progress }',
      timestamp: new Date().toISOString(),
    },
  });
});

// API Routes
const apiPrefix = constants.API_PREFIX;

// Progress API routes
app.use(`${apiPrefix}/progress`, progressRoutes);

// Health API routes
app.use(`${apiPrefix}/health`, healthRoutes);

// Welcome endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Multi-Step Flow Backend API',
    version: constants.API_VERSION,
    endpoints: {
      flowSession: {
        save: 'POST /progress',
        load: 'GET /progress?clientId=…',
        also: `POST/GET ${apiPrefix}/progress`,
      },
      progress: {
        create: `POST ${apiPrefix}/progress`,
        retrieve: `GET ${apiPrefix}/progress/:progressId`,
        updateStep: `POST ${apiPrefix}/progress/:progressId/step`,
        nextStep: `POST ${apiPrefix}/progress/:progressId/next`,
        previousStep: `POST ${apiPrefix}/progress/:progressId/previous`,
        getSummary: `GET ${apiPrefix}/progress/:progressId/summary`,
        reset: `POST ${apiPrefix}/progress/:progressId/reset`,
        delete: `DELETE ${apiPrefix}/progress/:progressId`,
      },
      health: `GET ${apiPrefix}/health`,
    },
    timestamp: new Date().toISOString(),
  });
});

// ==================== Error Handling ====================
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: constants.ERROR_CODES.NOT_FOUND,
      message: `Route not found: ${req.method} ${req.path}`,
      timestamp: new Date().toISOString(),
    },
  });
});

// Global error handler
app.use(errorHandler);

// ==================== Server Startup ====================
const PORT = constants.PORT;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║     Multi-Step Flow Backend API Running                    ║
║                                                            ║
║  🚀 Server: http://localhost:${PORT}                        ║
║  📚 API Prefix: ${apiPrefix}                             ║
║  🔧 Environment: ${constants.NODE_ENV}                       ║
║                                                            ║
║  Available Endpoints:                                      ║
║  • GET  / - API Documentation                             ║
║  • GET  /health - Server Health                           ║
║  • POST   ${apiPrefix}/progress - Create/Update Progress    ║
║  • GET    ${apiPrefix}/progress/:id - Retrieve Progress    ║
║  • POST   ${apiPrefix}/progress/:id/next - Next Step       ║
║  • POST   ${apiPrefix}/progress/:id/previous - Prev Step   ║
║  • GET    ${apiPrefix}/progress/:id/summary - Summary      ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
