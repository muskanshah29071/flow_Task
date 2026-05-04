# Multi-Step Flow Backend API Documentation

## Overview

This is a comprehensive backend API for the Multi-Step Flow application. It handles user progress tracking, step validation, and data persistence.

## API Base URL

```
http://localhost:3001/api/v1
```

## Endpoints

### 1. Create/Update Progress
**POST** `/progress`

Creates a new progress record or updates an existing one.

**Request Body:**
```json
{
  "progressId": "uuid-string (optional)",
  "currentStep": 1,
  "steps": {
    "step1": {
      "ageRange": "18-25"
    },
    "step2": {
      "goals": ["Fitness", "Health"]
    },
    "step3": {
      "preferences": ["Daily Reminders", "Weekly Reports"]
    },
    "step4": {
      "additionalInfo": "Some additional information"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Progress saved successfully",
  "data": {
    "progressId": "generated-uuid",
    "currentStep": 1,
    "isCompleted": false,
    "createdAt": "2024-05-04T10:00:00Z",
    "updatedAt": "2024-05-04T10:00:00Z",
    "steps": {...}
  }
}
```

---

### 2. Retrieve Progress
**GET** `/progress/:progressId`

Retrieves the current progress for a user.

**Response:**
```json
{
  "success": true,
  "message": "Progress retrieved successfully",
  "data": {
    "progressId": "uuid",
    "currentStep": 2,
    "isCompleted": false,
    "createdAt": "2024-05-04T10:00:00Z",
    "updatedAt": "2024-05-04T10:30:00Z",
    "steps": {...}
  }
}
```

---

### 3. Update Specific Step
**POST** `/progress/:progressId/step`

Updates data for a specific step with validation.

**Request Body:**
```json
{
  "stepNumber": 2,
  "stepData": {
    "goals": ["Fitness", "Mental Health"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Step 2 updated successfully",
  "data": {...}
}
```

---

### 4. Move to Next Step
**POST** `/progress/:progressId/next`

Advances the user to the next step in the flow.

**Response:**
```json
{
  "success": true,
  "message": "Moved to step 3",
  "data": {...}
}
```

---

### 5. Move to Previous Step
**POST** `/progress/:progressId/previous`

Returns the user to the previous step.

**Response:**
```json
{
  "success": true,
  "message": "Moved to step 1",
  "data": {...}
}
```

---

### 6. Get Summary
**GET** `/progress/:progressId/summary`

Retrieves a summary of all user responses.

**Response:**
```json
{
  "success": true,
  "message": "Summary retrieved successfully",
  "data": {
    "progressId": "uuid",
    "currentStep": 5,
    "isCompleted": true,
    "summary": {
      "ageRange": "18-25",
      "goals": ["Fitness", "Mental Health"],
      "preferences": ["Daily Reminders"],
      "additionalInfo": "Some text"
    },
    "progressPercentage": 100,
    ...
  }
}
```

---

### 7. Reset Progress
**POST** `/progress/:progressId/reset`

Resets the progress to the beginning.

**Response:**
```json
{
  "success": true,
  "message": "Progress reset successfully",
  "data": {...}
}
```

---

### 8. Delete Progress
**DELETE** `/progress/:progressId`

Deletes a progress record completely.

**Response:**
```json
{
  "success": true,
  "message": "Progress deleted successfully",
  "data": {
    "progressId": "uuid"
  }
}
```

---

### 9. Health Check
**GET** `/health`

Checks if the server is running.

**Response:**
```json
{
  "success": true,
  "message": "Server is healthy",
  "uptime": 123.45
}
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": ["optional error details"],
    "timestamp": "2024-05-04T10:00:00Z"
  }
}
```

### Common Error Codes

- `BAD_REQUEST` - Invalid request format or missing required fields
- `VALIDATION_ERROR` - Validation failed for step data
- `NOT_FOUND` - Progress record not found
- `SERVER_ERROR` - Internal server error

---

## Supported Values

### Age Ranges (Step 1)
- `13-17`
- `18-25`
- `26-35`
- `36-45`
- `45+`

### Goals (Step 2)
- `Fitness`
- `Nutrition`
- `Mental Health`
- `Learning`
- `Other`

### Preferences (Step 3)
- `Daily Reminders`
- `Weekly Reports`
- `Community Support`
- `Personalized Tips`

---

## Data Persistence

All data is persisted locally in the `/data/progress.json` file. The file is created automatically when the first progress record is saved.

---

## Flow Structure

1. **Step 1**: Age Range Selection
2. **Step 2**: Goal Selection (Multi-select)
3. **Step 3**: Preferences Selection (Multi-select)
4. **Step 4**: Additional Information
5. **Step 5**: Summary & Review

---

## Local Testing

### Start the backend server:
```bash
npm run backend
```

### Create a new progress:
```bash
curl -X POST http://localhost:3001/api/v1/progress \
  -H "Content-Type: application/json" \
  -d '{"currentStep": 1}'
```

### Retrieve progress:
```bash
curl http://localhost:3001/api/v1/progress/{progressId}
```

### Update a step:
```bash
curl -X POST http://localhost:3001/api/v1/progress/{progressId}/step \
  -H "Content-Type: application/json" \
  -d '{"stepNumber": 1, "stepData": {"ageRange": "18-25"}}'
```

---

## Features

✅ Multi-step flow management
✅ Input validation at each step
✅ Resume capability (progress saved locally)
✅ Navigation (next/previous steps)
✅ Progress summary
✅ Error handling with detailed messages
✅ Persistent storage
✅ UUID-based progress tracking
✅ Timestamps for all operations
✅ Clean response format

---

## Architecture

- **Controllers**: Handle request logic and validation
- **Models**: Define data structures
- **Routes**: API endpoint definitions
- **Middleware**: Request validation and error handling
- **Utils**: Helper functions and validators
- **Config**: Configuration and constants

---

## Future Enhancements

- Database integration (MongoDB, PostgreSQL)
- User authentication
- Advanced progress analytics
- Email notifications
- WebSocket real-time updates
- API rate limiting
