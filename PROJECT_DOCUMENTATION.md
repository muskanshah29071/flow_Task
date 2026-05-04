# Multi-Step Flow App - Project Documentation

## 📋 Project Overview

This is a complete multi-step flow application with React Native frontend and Express.js backend. It guides users through a 5-step process with validation, progress tracking, and resume capability.

## 🗂️ Project Structure

```
MultiStepFlowApp/
├── backend/                          # Backend API Server
│   ├── config/
│   │   └── constants.js             # App configuration and constants
│   ├── controllers/
│   │   └── ProgressController.js    # API endpoint logic
│   ├── middleware/
│   │   ├── errorHandler.js          # Error handling middleware
│   │   └── validation.js            # Request validation
│   ├── models/
│   │   └── ProgressModel.js         # Data model
│   ├── routes/
│   │   ├── progressRoutes.js        # Progress API routes
│   │   └── healthRoutes.js          # Health check routes
│   ├── utils/
│   │   ├── helpers.js               # Helper functions
│   │   ├── storage.js               # File storage manager
│   │   └── validators.js            # Data validators
│   ├── index.js                     # Backend server entry point
│   ├── API_DOCUMENTATION.md         # Complete API reference
│   └── README.md                    # Backend documentation
│
├── src/                             # Frontend Source Code
│   ├── api.js                       # API client utilities
│   ├── flow.js                      # Flow logic and step management
│   ├── storage.js                   # Local storage utilities
│   └── components/
│       ├── ChoiceChip.js            # Reusable choice component
│       ├── PrimaryButton.js         # Reusable button component
│       └── ProgressHeader.js        # Progress indicator component
│
├── assets/                          # Static assets (images, fonts, etc.)
├── App.js                           # Root component
├── app.json                         # Expo configuration
├── index.js                         # App entry point
├── server.js                        # Root server (delegates to backend)
├── package.json                     # Dependencies and scripts
├── .env.example                     # Environment configuration template
├── PROJECT_DOCUMENTATION.md         # This file
└── data/                            # (Auto-created) Persistent storage
    └── progress.json               # Saved user progress
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (for mobile development)

### Installation

1. Install dependencies:
```bash
npm install
```

2. (Optional) Create `.env` file from template:
```bash
cp .env.example .env
```

### Running the Application

#### Backend Server
```bash
npm run backend
```
Server runs on `http://localhost:3001`

#### Frontend (Web)
```bash
npm run web
```

#### Frontend (Android)
```bash
npm run android
```

#### Frontend (iOS)
```bash
npm run ios
```

#### Frontend (Expo)
```bash
npm start
```

## 📊 API Endpoints

All endpoints use the base URL: `http://localhost:3001/api/v1`

### Progress Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/progress` | Create/update progress |
| GET | `/progress/:progressId` | Retrieve progress |
| POST | `/progress/:progressId/step` | Update specific step |
| POST | `/progress/:progressId/next` | Move to next step |
| POST | `/progress/:progressId/previous` | Move to previous step |
| GET | `/progress/:progressId/summary` | Get progress summary |
| POST | `/progress/:progressId/reset` | Reset progress |
| DELETE | `/progress/:progressId` | Delete progress |

### Health & Status
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |
| GET | `/` | API documentation |

See [backend/API_DOCUMENTATION.md](./backend/API_DOCUMENTATION.md) for detailed endpoint documentation.

## 🎯 Features Implemented

### ✅ 1. Multi-Step Flow
- 5-step guided process
- Each step includes specific inputs:
  - **Step 1**: Age Range (single select)
  - **Step 2**: Goal Selection (multi-select)
  - **Step 3**: Preferences (multi-select)
  - **Step 4**: Additional Information (text input)
  - **Step 5**: Summary & Review

### ✅ 2. Validation
- Required field validation
- Type checking
- Detailed error messages
- Step-level validation before proceeding

### ✅ 3. Navigation
- Next button (advances if validation passes)
- Back button (returns to previous step)
- Direct step access (from summary)

### ✅ 4. Progress Indicator
- Current step display (Step X of 5)
- Visual progress bar
- Progress percentage
- Completion status

### ✅ 5. Conditional Flow
- Show/hide steps based on user input
- Example: Additional step if "Other" is selected
- Dynamic step adjustment

### ✅ 6. Backend Integration
- Express.js API server
- RESTful endpoints
- Request validation
- Error handling

### ✅ 7. Resume Capability
- Progress saved with timestamps
- Users continue from last step
- Track creation and update times
- Session persistence

### ✅ 8. Final Summary Screen
- Display all collected responses
- Edit capability (go back to any step)
- Progress percentage
- Completion status

### ✅ 9. Error Handling
- API failure recovery
- Retry mechanisms
- User-friendly error messages
- Detailed validation feedback

### ✅ 10. Local Persistence
- File-based storage (`/data/progress.json`)
- AsyncStorage for mobile
- Automatic save on each step
- Data survives app restart

## 🛠️ Technology Stack

### Frontend
- **React Native** - Cross-platform mobile framework
- **Expo** - Development and deployment platform
- **AsyncStorage** - Local data persistence

### Backend
- **Express.js** - Web framework
- **Node.js** - Runtime environment
- **CORS** - Cross-origin resource sharing

### Data Storage
- **File System** - Local JSON storage (development)
- **AsyncStorage** - Mobile local persistence

## 📝 API Request/Response Examples

### Create Progress
```bash
curl -X POST http://localhost:3001/api/v1/progress \
  -H "Content-Type: application/json" \
  -d '{
    "currentStep": 1,
    "steps": {
      "step1": { "ageRange": "18-25" }
    }
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Progress saved successfully",
  "data": {
    "progressId": "550e8400-e29b-41d4-a716-446655440000",
    "currentStep": 1,
    "isCompleted": false,
    "createdAt": "2024-05-04T10:00:00Z",
    "updatedAt": "2024-05-04T10:00:00Z",
    "steps": {...}
  }
}
```

### Update Step
```bash
curl -X POST http://localhost:3001/api/v1/progress/{progressId}/step \
  -H "Content-Type: application/json" \
  -d '{
    "stepNumber": 2,
    "stepData": {
      "goals": ["Fitness", "Mental Health"]
    }
  }'
```

### Move to Next Step
```bash
curl -X POST http://localhost:3001/api/v1/progress/{progressId}/next
```

### Get Summary
```bash
curl http://localhost:3001/api/v1/progress/{progressId}/summary
```

## 🔄 Data Flow

```
User Input (Frontend)
    ↓
Local State Update (AsyncStorage)
    ↓
API Call to Backend
    ↓
Backend Validation
    ↓
Save to File Storage
    ↓
Response to Frontend
    ↓
Update UI (Progress, Navigation)
```

## 💾 Data Persistence

### Local Storage Structure
```json
{
  "progressId-uuid": {
    "progressId": "uuid",
    "currentStep": 1,
    "isCompleted": false,
    "createdAt": "2024-05-04T10:00:00Z",
    "updatedAt": "2024-05-04T10:00:00Z",
    "resumedAt": null,
    "steps": {
      "step1": { "ageRange": "18-25" },
      "step2": { "goals": [...] },
      ...
    }
  }
}
```

## 🎨 UI Components

### ProgressHeader
- Displays current step (Step X of 5)
- Shows visual progress bar
- Responsive design

### ChoiceChip
- Single/multi-select options
- Active state styling
- Flexible sizing

### PrimaryButton
- Consistent button styling
- Loading states
- Disabled states

## 🧪 Testing Endpoints

### Test with Postman
1. Import the following endpoints
2. Set base URL to `http://localhost:3001/api/v1`
3. Use example requests from API_DOCUMENTATION.md

### Test with curl
See examples in API request section above.

### Test with Frontend
1. Start backend: `npm run backend`
2. Start frontend: `npm run web` or `npm start`
3. Navigate through steps
4. Check `/data/progress.json` for saved data

## 🔐 Security Considerations

- CORS enabled (configure origins in production)
- Input validation on all endpoints
- No sensitive data in logs (development only)
- Error messages don't expose internal details
- Consider adding authentication for production

## 📚 Configuration

### Backend Configuration
Edit `backend/config/constants.js`:
- Port number
- API version
- Flow steps and options
- Validation rules

### Environment Variables
Create `.env` file from `.env.example`:
- PORT
- NODE_ENV
- API configurations

## 🚨 Troubleshooting

### Port Already in Use
```bash
PORT=3002 npm run backend
```

### CORS Issues
Enable CORS in `backend/index.js` for specific origins:
```javascript
app.use(cors({
  origin: 'http://localhost:3000'
}));
```

### Storage Directory Not Created
Ensure write permissions in parent directory. The `/data` directory is auto-created.

### Progress Not Saving
1. Check backend is running
2. Verify network connection
3. Check browser console for errors
4. Verify AsyncStorage is properly configured

## 📈 Future Enhancements

- [ ] Database integration (MongoDB, PostgreSQL)
- [ ] User authentication & authorization
- [ ] Email notifications
- [ ] Progress analytics
- [ ] WebSocket real-time updates
- [ ] File uploads
- [ ] Multi-language support
- [ ] Push notifications
- [ ] Cloud storage backup
- [ ] Admin dashboard

## 📄 Documentation Files

- **PROJECT_DOCUMENTATION.md** (this file) - Overview of the entire project
- **backend/README.md** - Backend setup and usage
- **backend/API_DOCUMENTATION.md** - Complete API reference

## 🤝 Contributing

1. Follow the existing folder structure
2. Keep components small and reusable
3. Add proper error handling
4. Test API endpoints before deployment
5. Update documentation when adding features

## 📞 Support

For issues or questions:
1. Check the documentation files
2. Review API_DOCUMENTATION.md for endpoint details
3. Check browser console and backend logs
4. Verify environment configuration

## 📄 License

Same as parent project (if applicable)

---

**Last Updated**: May 4, 2024
**Version**: 1.0.0
