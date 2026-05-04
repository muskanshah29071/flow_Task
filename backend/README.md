# Backend - Multi-Step Flow Server

This folder contains the backend API server for the Multi-Step Flow application.

## Directory Structure

```
backend/
├── config/
│   └── constants.js          # Configuration constants and settings
├── controllers/
│   └── ProgressController.js # API endpoint logic
├── middleware/
│   ├── errorHandler.js       # Global error handling
│   └── validation.js         # Request validation
├── models/
│   └── ProgressModel.js      # Data model for progress
├── routes/
│   ├── progressRoutes.js     # Progress API routes
│   └── healthRoutes.js       # Health check routes
├── utils/
│   ├── helpers.js            # Helper functions
│   ├── storage.js            # File-based storage manager
│   └── validators.js         # Data validation utilities
├── index.js                  # Main server file
└── API_DOCUMENTATION.md      # Complete API docs
```

## Quick Start

### Installation

The dependencies are already in `package.json`. If needed, install them:

```bash
npm install
```

### Start the Server

```bash
npm run backend
```

The server will start on `http://localhost:3001`

### API Endpoints

- **POST** `/api/v1/progress` - Create/update progress
- **GET** `/api/v1/progress/:progressId` - Retrieve progress
- **POST** `/api/v1/progress/:progressId/step` - Update a step
- **POST** `/api/v1/progress/:progressId/next` - Move to next step
- **POST** `/api/v1/progress/:progressId/previous` - Move to previous step
- **GET** `/api/v1/progress/:progressId/summary` - Get progress summary
- **POST** `/api/v1/progress/:progressId/reset` - Reset progress
- **DELETE** `/api/v1/progress/:progressId` - Delete progress
- **GET** `/api/v1/health` - Server health check

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed API documentation.

## Key Features

### 1. **Multi-Step Flow Management**
   - 5-step user flow with validation
   - Dynamic navigation (next/back buttons)
   - Progress tracking

### 2. **Input Validation**
   - Step-level validation
   - Type checking
   - Required field validation
   - Custom validators for each step

### 3. **Data Persistence**
   - File-based storage (`/data/progress.json`)
   - Automatic directory creation
   - UUID-based progress tracking

### 4. **Resume Capability**
   - Progress saved with timestamps
   - Users can resume from where they left off
   - Track creation and update times

### 5. **Error Handling**
   - Consistent error response format
   - Detailed error messages
   - HTTP status codes
   - Validation error details

### 6. **Progress Summary**
   - View all collected responses
   - Edit capability (go back to any step)
   - Progress percentage calculation

## Configuration

Edit `config/constants.js` to customize:

- Port number
- Flow steps
- Available options (age ranges, goals, preferences)
- Validation rules

## Data Format

### Progress Structure

```javascript
{
  progressId: "uuid",
  currentStep: 1,
  isCompleted: false,
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp",
  resumedAt: "ISO timestamp or null",
  steps: {
    step1: { ageRange: "18-25" },
    step2: { goals: ["Fitness", "Health"] },
    step3: { preferences: ["Daily Reminders"] },
    step4: { additionalInfo: "Text..." },
    step5: { summary: null }
  }
}
```

## Development

### Adding a New Step

1. Update `FLOW_STEPS` and `TOTAL_STEPS` in `config/constants.js`
2. Add validation in `utils/validators.js`
3. Update `models/ProgressModel.js` to include new step structure
4. Add the step data structure in the controller

### Adding New Validation

1. Create validator function in `utils/validators.js`
2. Add corresponding constants in `config/constants.js`
3. Call validator in controller before saving

### Database Integration (Future)

When ready to integrate a database (MongoDB, PostgreSQL, etc.):

1. Create a new `database/` folder
2. Replace `StorageManager` methods in controllers with DB queries
3. Update models to include schema definitions
4. Create migration scripts if needed

## Testing

Use curl, Postman, or any HTTP client to test endpoints:

```bash
# Create progress
curl -X POST http://localhost:3001/api/v1/progress \
  -H "Content-Type: application/json" \
  -d '{"currentStep": 1}'

# Get progress
curl http://localhost:3001/api/v1/progress/{progressId}

# Update step
curl -X POST http://localhost:3001/api/v1/progress/{progressId}/step \
  -H "Content-Type: application/json" \
  -d '{"stepNumber": 1, "stepData": {"ageRange": "18-25"}}'
```

## Notes

- All timestamps are in ISO 8601 format
- Progress IDs are UUIDs (generated automatically)
- Data is stored in `/data/progress.json` relative to the workspace root
- CORS is enabled for all origins (configurable in `index.js`)

## Troubleshooting

### Port Already in Use
Change the port in `config/constants.js` or set `PORT` environment variable:
```bash
PORT=3002 npm run backend
```

### Storage Directory Issues
Ensure the parent directory has write permissions. The `/data` directory is created automatically.

### CORS Issues
CORS is enabled for all origins. Modify in `index.js` if needed:
```javascript
app.use(cors({
  origin: 'http://localhost:3000'
}));
```

## License

Same as parent project.
