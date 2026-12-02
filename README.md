# NEXORA – College Event Management & Student Engagement Platform

\<p align="center">   \<strong>Where Campus Connects\</strong> \</p>

\<p align="center">   A comprehensive full-stack campus platform that connects students, event organisers and administrators through event management, real-time engagement, attendance tracking, achievements and intelligent assistance. \</p>

\<p align="center">   \<a href="[https://nexora-frontend.onrender.com](https://nexora-frontend.onrender.com)">\<strong>🌐 Live Application\</strong>\</a> ·   \<a href="[https://nexora-1m5k.onrender.com](https://nexora-1m5k.onrender.com)">\<strong>⚙️ Backend API\</strong>\</a> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge\&logo=react\&logoColor=black)" alt="React 19" />   \<img src="[https://img.shields.io/badge/Node.js-24+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-24+-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" alt="Node.js" />   \<img src="[https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express-5-000000?style=for-the-badge\&logo=express\&logoColor=white)" alt="Express 5" />   \<img src="[https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge\&logo=mongodb\&logoColor=white)" alt="MongoDB" /> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Frontend-React%20%2B%20Vite-646CFF?style=flat-square&logo=vite&logoColor=white](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-646CFF?style=flat-square\&logo=vite\&logoColor=white)" alt="Frontend" />   \<img src="[https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=flat-square&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=flat-square\&logo=nodedotjs\&logoColor=white)" alt="Backend" />   \<img src="[https://img.shields.io/badge/Real--Time-Socket.IO-010101?style=flat-square&logo=socketdotio&logoColor=white](https://img.shields.io/badge/Real--Time-Socket.IO-010101?style=flat-square\&logo=socketdotio\&logoColor=white)" alt="Socket.IO" />   \<img src="[https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?style=flat-square\&logo=googlegemini\&logoColor=white)" alt="Gemini AI" />   \<img src="[https://img.shields.io/badge/Deployment-Render-46E3B7?style=flat-square&logo=render&logoColor=black](https://img.shields.io/badge/Deployment-Render-46E3B7?style=flat-square\&logo=render\&logoColor=black)" alt="Render" /> \</p>

---

## 🌐 Live Deployment

NEXORA is deployed on Render with separate frontend and backend services.

| Component        | Deployment                                                           |
| ---------------- | -------------------------------------------------------------------- |
| Frontend         | [nexora-frontend.onrender.com](https://nexora-frontend.onrender.com) |
| Backend          | [nexora-1m5k.onrender.com](https://nexora-1m5k.onrender.com)         |
| Hosting Platform | Render                                                               |
| Database         | MongoDB                                                              |

**Live Application:** [Visit NEXORA](https://nexora-frontend.onrender.com)

## 📸 Homepage Preview

<p align="center">
  <img src="frontend/src/assets/Nexora_HomePage.png"
       alt="NEXORA Homepage Preview"
       width="100%">
</p>

<p align="center">
  <em>Explore NEXORA – Where Campus Connects.</em>
</p>

## ✨ Key Features

- **Event Management:** Create, discover, register for events, manage capacity and waitlists.
- **QR Attendance:** QR-based event check-in and attendance tracking.
- **Invitation Management:** Send email invitations with secure public acceptance and rejection.
- **Announcements & Notifications:** Keep participants informed with real-time updates.
- **Certificates:** Manage certificates and public verification.
- **Gamification:** Achievements, XP, quests and leaderboards.
- **Team Collaboration:** Team creation and membership management.
- **Discussions & Feedback:** Event comments, discussions and participant feedback.
- **Smart Hub AI:** Gemini-powered assistance and event recommendations.
- **Analytics:** Event participation, attendance and engagement insights.
- **Administration:** User management, event approvals, audit logs and system settings.
- **Additional Modules:** Gallery, sponsorship, finance, wallet, college and department management.

## 👥 User Roles

| Role        | Access                                                             |
| ----------- | ------------------------------------------------------------------ |
| Participant | Events, registration, attendance, certificates and engagement      |
| Organizer   | Event creation, participant management, invitations and attendance |
| Admin       | Platform administration, analytics and system management           |

## 🛠️ Technology Stack

**Frontend**

- React 19, Vite, JavaScript
- Tailwind CSS 4, Material UI
- Redux Toolkit, React Context
- React Router, Axios

**Backend**

- Node.js, Express 5
- MongoDB, Mongoose
- JWT Authentication, Google OAuth
- Socket.IO
- Nodemailer, Multer, Sharp
- Google Gemini AI

**Development & Deployment**

- Visual Studio Code
- Git and GitHub
- Render
- Postman

## 📁 Project Structure

```text
NEXORA/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── test/
│   └── package.json
│
├── server/
│   ├── src/
│   ├── scripts/
│   ├── test/
│   └── package.json
│
├── .github/
│   └── workflows/
├── .env.example
├── .gitignore
├── README.md
└── RELEASE_VERIFICATION.md
```

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 24.x or a compatible version specified by the project
- MongoDB 6+
- npm

### 1. Clone the repository

```bash
git clone https://github.com/Pranav-Patil2008/NEXORA.git
cd NEXORA
```

### 2. Setup the backend

```bash
cd server
npm ci
cp .env.example .env
```

Configure the required variables in `server/.env`.

### 3. Setup the frontend

Open another terminal:

```bash
cd frontend
npm ci
cp .env.example .env
```

Configure the frontend URLs in `frontend/.env`.

### 4. Start the backend

```bash
cd server
npm run dev
```

### 5. Start the frontend

```bash
cd frontend
npm run dev
```

Open the application:

```text
http://localhost:5173
```

Backend API:

```text
http://localhost:8011/api
```

## 🔑 Environment Variables

**Backend (`server/.env`)**

```env
NODE_ENV=development
PORT=8011
MONGODB_URI=mongodb://127.0.0.1:27017/nexora
JWT_SECRET=your_secure_secret
JWT_REFRESH_SECRET=your_another_secure_secret
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=
GOOGLE_CLIENT_ID=
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=
```

**Frontend (`frontend/.env`)**

```env
VITE_API_URL=http://localhost:8011/api
VITE_SOCKET_URL=http://localhost:8011
VITE_PUBLIC_APP_URL=http://localhost:5173
VITE_GOOGLE_CLIENT_ID=
```

For production, configure the corresponding frontend and backend URLs and credentials in the Render Environment settings.

Never commit real credentials, API keys or `.env` files.

## 🧪 Testing

**Frontend**

```bash
cd frontend
npm test
npm run lint
npm run build
```

**Backend**

```bash
cd server
npm test
npm run check
npm run qa
```

## 🚀 Deployment on Render

NEXORA uses separate Render services for its frontend and backend.

**Frontend Deployment**

- Hosting: Render
- Live URL: [https://nexora-frontend.onrender.com](https://nexora-frontend.onrender.com)

**Backend Deployment**

- Hosting: Render
- Live URL: [https://nexora-1m5k.onrender.com](https://nexora-1m5k.onrender.com)

**Deployment Workflow**

1. Maintain the source code in the GitHub repository.
2. Connect the appropriate GitHub branch to the Render services.
3. Configure production environment variables in Render.
4. Build and deploy the frontend and backend.
5. Verify deployment through the live application.

When automatic deployment is enabled, pushing new commits to the connected GitHub branch can trigger a new Render deployment.

For more information: [Render Documentation](https://render.com/docs/deploys).

## 🔒 Security

- JWT-based authentication and role-based authorisation.
- Password hashing.
- Protected API routes.
- Rate limiting and security middleware.
- Secure external invitation tokens.
- Environment-based secrets management.

## 📚 Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Documentation](server/README.md)
- [Release Verification](RELEASE_VERIFICATION.md)

## 📄 License

No open-source licence has currently been specified. Contact the project owner for reuse and distribution permissions.

---

\<p align="center">   \<strong>NEXORA – Where Campus Connects\</strong>   \<br/>   Connecting Students • Empowering Organisers • Simplifying Campus Events \</p>
