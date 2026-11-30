# 🎨 NEXORA Frontend

**Where Campus Connects**

The frontend application of **NEXORA – College Event Management & Student Engagement Platform**, providing a responsive and interactive interface for students, organisers and administrators.

Built with React 19, Vite, Tailwind CSS and Material UI, it connects users with NEXORA's event management, attendance, engagement and AI-powered features.

## ✨ Key Features

- **Event Management:** Event discovery, registration, event details and waitlists.
- **Dashboards:** Dedicated participant, organiser and admin interfaces.
- **QR Attendance:** QR scanning and attendance management.
- **Authentication:** Login, registration, password recovery and Google OAuth.
- **Certificates:** Certificate access and verification.
- **Gamification:** Achievements, XP, quests and leaderboards.
- **Notifications:** Announcements and real-time updates.
- **Team Collaboration:** Team management and participation.
- **Smart Hub AI:** AI-powered assistance and event recommendations.
- **Analytics:** Interactive dashboards and visual reports.
- **Theme System:** Light mode, dark mode and system theme.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | UI development |
| Vite | Development server and build tool |
| JavaScript (ES6+) | Application logic |
| Tailwind CSS 4 | Styling |
| Material UI | UI components |
| Redux Toolkit | State management |
| React Context API | Shared application state |
| React Router DOM | Routing |
| Axios | API communication |
| Formik + Yup | Forms and validation |
| Lucide React | Icons |
| Recharts | Data visualisation |
| Socket.IO Client | Real-time communication |
| Google GenAI SDK | AI integration |

## 🏗️ Architecture

The frontend follows a component-based architecture with separated application responsibilities.

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── services/
│   ├── redux/
│   │   └── slices/
│   ├── context/
│   ├── hooks/
│   ├── routes/
│   └── utils/
│
├── test/
├── .env.example
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
└── vercel.json
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 24.15.0 or newer
- npm
- Running NEXORA backend

### 1. Navigate to Frontend

```bash
cd frontend
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create a `.env` file:

```bash
cp .env.example .env
```

Configure the following variables:

```env
VITE_API_URL=http://localhost:8011/api
VITE_SOCKET_URL=http://localhost:8011
VITE_PUBLIC_APP_URL=http://localhost:5173
VITE_GOOGLE_CLIENT_ID=
```

### 4. Start Development Server

```bash
npm run dev
```

Open the application:

`http://localhost:5173`

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Generate production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated tests |

## 🚀 Deployment

The frontend includes Vercel configuration through `vercel.json`, including SPA routing support.

For deployment:

1. Configure the frontend environment variables.
2. Set the production backend API URL.
3. Set the production Socket.IO URL.
4. Build using `npm run build`.
5. Deploy the frontend to Vercel or another compatible hosting platform.

## 🔗 Related Documentation

- [Main Project README](../README.md)
- [Backend Documentation](../server/README.md)

---

<p align="center">
  **NEXORA Frontend — Where Campus Connects**
</p>