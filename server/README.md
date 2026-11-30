# NEXORA Backend

The backend API for **NEXORA – College Event Management & Student Engagement Platform**. It provides authentication, event operations, attendance tracking, notifications, real-time communication, certificates, analytics, and supporting platform services.

## Technology Stack

- **Runtime:** Node.js 24.15+
- **Framework:** Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT), refresh tokens, Google Sign-In
- **Real-time communication:** Socket.IO
- **Email:** Nodemailer with SMTP
- **AI integration:** Google Gemini API
- **Security and middleware:** Helmet, CORS, rate limiting, validation, and request compression
- **File handling:** Multer and Sharp

## Core Responsibilities

- User authentication and account management
- Event creation, management, registration, and approvals
- Attendance sessions and QR-based attendance workflows
- Waitlists, invitations, and announcements
- Notifications and real-time updates
- Certificates and achievement tracking
- Gamification, teams, and leaderboards
- Analytics and administrative operations
- Gallery, sponsorship, and finance-related services
- AI-powered Smart Hub integration

## Project Structure

```text
server/
├── src/
│   ├── config/          # Database configuration
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Authentication, validation and uploads
│   ├── models/          # Mongoose models
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic and services
│   ├── sockets/         # Socket.IO configuration
│   ├── utils/           # Shared utilities
│   ├── app.js           # Express application
│   └── server.js        # Server entry point
├── scripts/             # QA and utility scripts
├── test/                # Automated tests
├── uploads/             # Runtime uploaded files
├── .env.example
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 24.15 or newer
- MongoDB running locally or an accessible MongoDB connection
- npm

### Installation

```bash
cd server
npm ci
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the required variables in `server/.env`:

```env
NODE_ENV=development
PORT=8011

MONGODB_URI=mongodb://127.0.0.1:27017/nexora

JWT_SECRET=your-long-random-secret
JWT_REFRESH_SECRET=your-different-long-random-secret

FRONTEND_URL=http://localhost:5173
CLIENT_URLS=http://localhost:5173
```

Use unique, randomly generated JWT secrets of at least 32 characters.

### Optional Integrations

Configure these variables only when using the corresponding integrations:

| Integration | Environment variables |
|---|---|
| Google Sign-In | `GOOGLE_CLIENT_ID` |
| Gemini Smart Hub | `GEMINI_API_KEY`, `GEMINI_MODEL_ORDER` |
| SMTP Email | `EMAIL_SERVICE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE` |

The AI request timeout can be configured using `AI_REQUEST_TIMEOUT_MS`.

Never commit `.env` files, API keys, passwords, or other credentials.

## Running the Backend

Start the development server:

```bash
npm run dev
```

Start without watch mode:

```bash
npm start
```

The default local endpoints are:

| Endpoint | URL |
|---|---|
| API Base URL | `http://localhost:8011/api` |
| Health Check | `http://localhost:8011/health` |

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with Node.js watch mode |
| `npm start` | Start the production server |
| `npm test` | Run automated tests using Node.js Test Runner |
| `npm run check` | Check server entry-point syntax |
| `npm run qa` | Run static backend QA checks |

## Frontend Integration

The frontend connects to the backend through the following variables in `frontend/.env`:

```env
VITE_API_URL=http://localhost:8011/api
VITE_SOCKET_URL=http://localhost:8011
VITE_PUBLIC_APP_URL=http://localhost:5173
```

Ensure that the frontend and backend URLs match your local or deployed configuration.

## Runtime File Storage

User-uploaded files are stored in `server/uploads/` during runtime. Uploaded content is not included in the GitHub repository. The application uses this directory for runtime file storage.

## Related Documentation

See the [root README](../README.md) for the complete NEXORA platform overview, installation workflow, and deployment information.

See the [frontend README](../frontend/README.md) for frontend setup and configuration.