# MCQ Evaluation Platform - Project Plan & Architecture

## 📋 Project Overview

### Current State

- **Existing**: Electron-based MCQ quiz application
- **Features**: Fetches markdown quiz files from GitHub, parses questions, handles user submissions
- **Architecture**: Standalone desktop app with no backend server

### Target State

- **New Platform**: Web-based internal evaluation platform
- **Purpose**: Internal tool for organizational assessments and competitions
- **Architecture**: TypeScript/Express.js backend + Vue.js SPA frontend

---

## 🎯 Requirements Analysis

### Core Requirements

1. **Internal Evaluation Tool** - Self-hosted on organization's server
2. **Competition-Based System** - Admin creates challenges, users participate
3. **User Authentication** - Email + OTP verification system
4. **Leaderboard System** - Real-time rankings and performance tracking
5. **Admin Dashboard** - Competition management and monitoring
6. **MCQ Support** - Multiple choice questions with multimedia content

### Key Features

- ✅ **Admin Controls**: Create/manage competitions with multiple quiz URLs
- ✅ **User Authentication**: Simple email + OTP login system
- ✅ **Competition Lifecycle**: Scheduled competitions with time windows
- ✅ **Leaderboards**: Real-time rankings with multiple metrics
- ✅ **Quiz Management**: Support for GitHub-hosted markdown quiz files
- ✅ **Results Export**: CSV/Excel reports for analysis
- ✅ **Responsive Design**: Mobile-friendly interface

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐
│   Vue.js SPA    │ ◄─────────────► │ Express.js API  │
│   (Frontend)    │                 │   (Backend)     │
└─────────────────┘                 └─────────────────┘
         │                                   │
         │                                   │
         ▼                                   ▼
┌─────────────────┐                 ┌─────────────────┐
│   Browser       │                 │   MongoDB       │
│   Storage       │                 │   Database      │
└─────────────────┘                 └─────────────────┘
```

### Technology Stack

#### Backend: TypeScript + Express.js

```typescript
// Core Dependencies
- express: Web framework
- mongoose: MongoDB ODM
- jsonwebtoken: JWT authentication
- nodemailer: Email/OTP sending
- bcryptjs: Password hashing
- cors: Cross-origin requests
- helmet: Security headers
- express-rate-limit: Rate limiting
```

#### Frontend: Vue.js 3 SPA

```typescript
// Core Dependencies
- vue@3: Frontend framework
- vue-router: SPA routing
- pinia: State management
- axios: API communication
- marked: Markdown rendering
- @vueuse/core: Utility functions
```

#### Database: MongoDB

```typescript
// Why MongoDB?
✅ Flexible schema - Perfect for quiz data variations
✅ Fast development - No migrations, just start coding
✅ JSON-native - Matches TypeScript interfaces perfectly
✅ Aggregation pipeline - Powerful leaderboard queries
✅ Easy scaling - Horizontal scaling when needed
✅ Great TypeScript support - Mongoose + types
```

#### Build Tools

```typescript
- Vite: Fast development server + build tool
- TypeScript: Full-stack type safety
- ESLint + Prettier: Code quality
- Concurrently: Run frontend + backend together
```

---

## 📊 Database Schema Design

### MongoDB Collections

#### 1. Users Collection

```typescript
interface User {
  _id: ObjectId;
  email: string;
  createdAt: Date;
  lastLoginAt: Date;
  isAdmin: boolean;
}
```

#### 2. Competitions Collection

```typescript
interface Competition {
  _id: ObjectId;
  title: string;
  description: string;
  mcqUrls: string[];           // Array of GitHub URLs
  startDate: Date;
  endDate: Date;
  maxAttempts: number;
  isActive: boolean;
  createdBy: ObjectId;         // Reference to User
  createdAt: Date;
  updatedAt: Date;
}
```

#### 3. User Scores Collection

```typescript
interface UserScore {
  _id: ObjectId;
  userId: ObjectId;            // Reference to User
  competitionId: ObjectId;     // Reference to Competition
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  timeTaken: number;           // Seconds
  attemptsUsed: number;
  completedAt: Date;
  quizResults: QuizResult[];   // Detailed results per quiz
}

interface QuizResult {
  quizUrl: string;
  score: number;
  maxScore: number;
  timeTaken: number;
  answers: UserAnswer[];
}
```

#### 4. OTP Sessions Collection

```typescript
interface OTPSession {
  _id: ObjectId;
  email: string;
  otp: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}
```

#### 5. Quiz Data Cache Collection

```typescript
interface QuizData {
  _id: ObjectId;
  url: string;
  subject: string;
  minScore: number;
  questions: Question[];
  parsedAt: Date;
  cacheExpiry: Date;
}
```

---

## 🔄 User Flows & Competition Lifecycle

### Admin Flow

```typescript
1. Admin logs in → Admin dashboard
2. Create competition → Set title, URLs, dates, attempts
3. Activate competition → Users can join
4. Monitor progress → Real-time leaderboard
5. Export results → CSV/Excel reports
```

### User Flow

```typescript
1. User visits platform → Landing page
2. Enter email → Receive OTP
3. Verify OTP → Access dashboard
4. View active competitions → Join competition
5. Take MCQ quiz → Submit answers
6. View results → Check leaderboard position
7. Retry (if attempts remaining) → Improve score
```

### Competition States

```typescript
enum CompetitionStatus {
  DRAFT = 'draft',           // Admin creating
  SCHEDULED = 'scheduled',   // Not yet started
  ACTIVE = 'active',         // Users can participate
  ENDED = 'ended',           // Competition closed
  ARCHIVED = 'archived'      // Historical data
}
```

---

## 🏆 Leaderboard System

### Scoring Strategy

```typescript
interface UserScore {
  userId: string;
  email: string;
  competitionId: string;
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  timeTaken: number;        // Seconds to complete
  attemptsUsed: number;
  completedAt: Date;
  rank: number;
}
```

### Ranking Algorithm

```typescript
// Primary: Score percentage
// Secondary: Time taken (faster = better)
// Tertiary: Fewer attempts used
```

### MongoDB Aggregation for Leaderboards

```typescript
const getLeaderboard = async (competitionId: string) => {
  return await UserScore.aggregate([
    { $match: { competitionId: new ObjectId(competitionId) } },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $project: {
        email: '$user.email',
        totalScore: 1,
        percentage: 1,
        timeTaken: 1,
        attemptsUsed: 1,
        completedAt: 1
      }
    },
    { $sort: { percentage: -1, timeTaken: 1, attemptsUsed: 1 } },
    { $addFields: { rank: { $add: [{ $indexOfArray: ['$totalScore', '$totalScore'] }, 1] } } }
  ]);
};
```

---

## 🔐 Authentication System

### Email + OTP Flow

```typescript
// Authentication Flow
1. User enters email → Backend sends OTP
2. User enters OTP → Backend validates & creates session
3. User can join competitions → Tracked in leaderboard
```

### Session Management

```typescript
// JWT-based sessions
interface UserSession {
  userId: string;
  email: string;
  joinedAt: Date;
  competitions: string[];
}
```

### Security Features

- ✅ **Rate limiting** on OTP requests
- ✅ **OTP expiration** (5-10 minutes)
- ✅ **Attempt limits** for OTP verification
- ✅ **JWT tokens** with expiration
- ✅ **CORS protection**
- ✅ **Helmet security headers**

---

## 📡 API Endpoints

### Authentication

```typescript
POST /api/auth/send-otp        // Send OTP to email
POST /api/auth/verify-otp      // Verify OTP & login
POST /api/auth/logout          // Logout user
GET  /api/auth/me             // Get current user
```

### Competitions

```typescript
GET  /api/competitions         // List active competitions
GET  /api/competitions/:id     // Get competition details
POST /api/competitions/:id/join // Join competition
POST /api/competitions/:id/submit // Submit answers
GET  /api/competitions/:id/status // Get user's competition status
```

### Admin

```typescript
POST /api/admin/competitions   // Create competition
PUT  /api/admin/competitions/:id // Update competition
DELETE /api/admin/competitions/:id // Delete competition
GET  /api/admin/leaderboard/:id // Get leaderboard
GET  /api/admin/export/:id     // Export results
GET  /api/admin/stats/:id      // Get competition statistics
```

### Leaderboard

```typescript
GET  /api/leaderboard/:id      // Get competition leaderboard
GET  /api/leaderboard/global   // Global leaderboard
GET  /api/leaderboard/user/:id // User's performance history
```

---

## 📁 Project Structure

```
mcq-evaluation-platform/
├── backend/                    # Express.js API
│   ├── src/
│   │   ├── models/            # Mongoose models
│   │   │   ├── User.ts
│   │   │   ├── Competition.ts
│   │   │   ├── UserScore.ts
│   │   │   ├── OTPSession.ts
│   │   │   └── QuizData.ts
│   │   ├── controllers/        # API route handlers
│   │   │   ├── auth.ts
│   │   │   ├── competitions.ts
│   │   │   ├── leaderboard.ts
│   │   │   └── admin.ts
│   │   ├── services/          # Business logic
│   │   │   ├── email.ts
│   │   │   ├── quiz.ts
│   │   │   ├── scoring.ts
│   │   │   └── leaderboard.ts
│   │   ├── config/            # Configuration
│   │   │   └── database.ts
│   │   ├── middleware/        # Auth, validation
│   │   │   ├── auth.ts
│   │   │   └── validation.ts
│   │   ├── types/             # TypeScript types
│   │   └── app.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/                  # Vue.js SPA
│   ├── src/
│   │   ├── views/            # Page components
│   │   │   ├── Login.vue     # Email/OTP entry
│   │   │   ├── Dashboard.vue # User dashboard
│   │   │   ├── Competition.vue # Take quiz
│   │   │   ├── Leaderboard.vue # View rankings
│   │   │   └── Admin.vue     # Admin panel
│   │   ├── components/       # Reusable components
│   │   │   ├── QuizCard.vue
│   │   │   ├── LeaderboardTable.vue
│   │   │   ├── CompetitionForm.vue
│   │   │   └── OTPForm.vue
│   │   ├── stores/           # Pinia stores
│   │   │   ├── auth.ts
│   │   │   ├── competitions.ts
│   │   │   └── leaderboard.ts
│   │   ├── services/         # API services
│   │   │   └── api.ts
│   │   ├── types/            # TypeScript types
│   │   └── main.ts
│   ├── package.json
│   └── vite.config.ts
├── shared/                    # Shared types
│   └── types/
│       ├── user.ts
│       ├── competition.ts
│       └── score.ts
├── docker-compose.yml         # MongoDB + App
├── Dockerfile                 # Production build
├── .env.example              # Environment variables
└── README.md
```

---

## 🐳 Deployment Strategy

### Docker Setup

```yaml
# docker-compose.yml
version: '3.8'
services:
  mongodb:
    image: mongo:7.0
    container_name: mcq-mongodb
    restart: always
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password123
      MONGO_INITDB_DATABASE: mcq_platform
    volumes:
      - mongodb_data:/data/db

  app:
    build: .
    container_name: mcq-app
    restart: always
    ports:
      - "3000:3000"
    environment:
      MONGODB_URI: mongodb://admin:password123@mongodb:27017/mcq_platform?authSource=admin
      NODE_ENV: production
    depends_on:
      - mongodb

volumes:
  mongodb_data:
```

### Environment Variables

```bash
# .env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://admin:password123@localhost:27017/mcq_platform?authSource=admin
JWT_SECRET=your-super-secret-jwt-key
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
CORS_ORIGIN=http://localhost:3000
```

---

## 🚀 Development Workflow

### Quick Start Commands

```bash
# Install dependencies
npm install

# Development (both frontend + backend)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run with Docker
docker-compose up -d
```

### Development Scripts

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm run dev",
    "build": "npm run build:backend && npm run build:frontend",
    "build:backend": "cd backend && npm run build",
    "build:frontend": "cd frontend && npm run build",
    "start": "cd backend && npm start"
  }
}
```

---

## 🎯 Key Features Summary

### For Users

- ✅ **Simple authentication** (email + OTP)
- ✅ **Join competitions** easily
- ✅ **Take MCQ quizzes** with multimedia support
- ✅ **View real-time leaderboards**
- ✅ **Track personal progress**
- ✅ **Mobile-responsive** interface

### For Admins

- ✅ **Create competitions** with multiple quiz URLs
- ✅ **Set time windows** and attempt limits
- ✅ **Monitor participation** in real-time
- ✅ **Export detailed reports**
- ✅ **Manage competition lifecycle**
- ✅ **View analytics** and statistics

### For Organization

- ✅ **Internal evaluation** tool
- ✅ **Competition-based** learning
- ✅ **Performance tracking**
- ✅ **Self-hosted** and secure
- ✅ **Scalable** architecture
- ✅ **Easy maintenance**

---

## 🔧 MongoDB Advantages

### Development Speed

- ✅ **No migrations** - just start coding
- ✅ **Flexible schema** - add fields anytime
- ✅ **JSON-native** - matches TypeScript perfectly
- ✅ **Fast prototyping** - iterate quickly

### Performance

- ✅ **Aggregation pipeline** - powerful leaderboard queries
- ✅ **Indexing** - fast lookups on email, competitionId
- ✅ **Caching** - store parsed quiz data
- ✅ **Horizontal scaling** - when you need it

### Maintenance

- ✅ **Simple deployment** - single MongoDB instance
- ✅ **Easy backups** - mongodump/mongorestore
- ✅ **Monitoring** - built-in tools
- ✅ **Self-hosted** - full control

---

## 📈 Future Enhancements

### Phase 2 Features

- 🔄 **Real-time notifications** (WebSocket)
- 📊 **Advanced analytics** dashboard
- 🏆 **Achievement system** with badges
- 📱 **Mobile app** (React Native/Flutter)
- 🔗 **SSO integration** (LDAP/Active Directory)
- 📧 **Email notifications** for competition updates

### Phase 3 Features

- 🤖 **AI-powered** question generation
- 📊 **Predictive analytics** for performance
- 🌐 **Multi-tenant** support
- 🔒 **Advanced security** features
- 📱 **Offline support** for quizzes
- 🎯 **Personalized** learning paths

---

## 🎉 Conclusion

This architecture provides a **robust, scalable, and maintainable** internal evaluation platform that:

- **Leverages modern technologies** (TypeScript, Vue.js, MongoDB)
- **Ensures rapid development** with MongoDB's flexibility
- **Provides excellent user experience** with Vue.js SPA
- **Scales easily** as the organization grows
- **Maintains security** with proper authentication and validation
- **Enables easy deployment** with Docker containerization

The choice of MongoDB over PostgreSQL makes this project much more **agile and maintainable**, allowing for rapid iteration and easy schema changes as requirements evolve.

---

*Document created: January 2024*
*Last updated: January 2024*
*Version: 1.0*
