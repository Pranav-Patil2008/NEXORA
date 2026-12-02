import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

// ==========================================
// ROUTES
// ==========================================
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import eventRoutes from "./routes/event.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import announcementRoutes from "./routes/announcement.routes.js";
import auditRoutes from "./routes/audit.routes.js";
import achievementRoutes from "./routes/achievement.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import certificateRoutes from "./routes/certificate.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import premiumRoutes from "./routes/premium.routes.js";
import invitationRoutes from "./routes/invitation.routes.js";
import galleryRoutes from "./routes/gallery.routes.js";
import visionRoutes from "./routes/vision.routes.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
const app = express();

app.use((req, res, next) => {
  const requestId = req.get("x-request-id") || randomUUID();
  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);
  next();
});

// Required when deployed behind Render, Railway, Nginx, or another reverse proxy.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

// ==========================================
// SOCKET.IO ATTACHMENT
// ==========================================
// IMPORTANT: this must be registered before any route handlers so that
// req.io / req.leaderboardIO are available inside controllers. Call
// attachSocket(io, leaderboardIO) from server.js right after app is
// created and BEFORE startServer() begins handling traffic. Previously
// this middleware was added in server.js *after* app.js had already
// finished registering routes and the catch-all 404/error handlers,
// which meant req.io was always undefined and no real-time event
// (leaderboard updates, announcement pushes) ever reached clients.
let socketHandles = { io: null, leaderboardIO: null };
export const attachSocket = (io, leaderboardIO) => {
  socketHandles = { io, leaderboardIO };
};
app.use((req, res, next) => {
  req.io = socketHandles.io;
  req.leaderboardIO = socketHandles.leaderboardIO;
  next();
});

const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "NEXORA API",
    version: "1.0.0",
    description: "College Event Management System API",
  },
  servers: [{ url: "/api" }],
  paths: {
    "/auth/register": { post: { summary: "Register a user" } },
    "/auth/login": { post: { summary: "Login" } },
    "/auth/refresh-token": { post: { summary: "Refresh access token" } },
    "/auth/me": { get: { summary: "Get current user" } },
    "/events": {
      get: { summary: "List events" },
      post: { summary: "Create event" },
    },
    "/events/{id}": {
      get: { summary: "Get event" },
      put: { summary: "Update event" },
      delete: { summary: "Delete event" },
    },
    "/events/{id}/register": {
      post: { summary: "Register for event (or waitlist if full)" },
      delete: {
        summary: "Cancel registration (auto-promotes next waitlisted user)",
      },
    },
    "/events/{id}/waitlist": {
      get: { summary: "View event waitlist (organizer/admin)" },
      delete: { summary: "Leave the waitlist" },
    },
    "/events/{id}/waitlist/me": {
      get: { summary: "Get my waitlist position" },
    },
    "/events/{id}/participants/export": {
      get: { summary: "Export participants as CSV" },
    },
    "/events/{id}/clone": {
      post: { summary: "Clone event as a draft template" },
    },
    "/invitations": {
      post: { summary: "Send an event invitation" },
    },
    "/invitations/mine": {
      get: { summary: "Get current user's received invitations" },
    },
    "/invitations/sent": {
      get: { summary: "Get invitations sent by organizer/admin" },
    },
    "/invitations/recipients": {
      get: { summary: "Search participant recipients" },
    },
    "/leaderboard/event/{eventId}": {
      get: { summary: "Get event leaderboard" },
    },
    "/analytics/admin": { get: { summary: "Admin analytics" } },
    "/analytics/organizer": { get: { summary: "Organizer analytics" } },
    "/audit-logs": { get: { summary: "Audit logs" } },
    "/certificates/verify/{certificateId}": {
      get: { summary: "Verify certificate" },
    },
    "/certificates/me": { get: { summary: "Get current user certificates" } },
    "/premium/events/{id}/attendance/start": {
      post: { summary: "Start live QR attendance" },
    },
    "/premium/events/check-in": {
      post: { summary: "Check in with attendance QR" },
    },
    "/premium/events/{id}/feedback": {
      get: { summary: "Event feedback analytics" },
      post: { summary: "Submit event feedback" },
    },
    "/premium/events/{id}/comments": {
      get: { summary: "Event discussion" },
      post: { summary: "Add event discussion post" },
    },
    "/premium/engagement/me": { get: { summary: "Get engagement XP" } },
    "/premium/recommendations": {
      get: { summary: "Get smart event recommendations" },
    },
    "/premium/assistant": { post: { summary: "Ask NEXORA AI assistant" } },
    "/certificates/event/{eventId}/user/{userId}": {
      post: { summary: "Issue a certificate" },
    },
  },
};

const allowedOrigins = (
  process.env.CLIENT_URLS ||
  process.env.CLIENT_URL ||
  "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);


// ==========================================
// SECURITY
// ==========================================
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

// ==========================================
// CORS
// ==========================================
app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin?.replace(/\/+$/, "");

      if (
        !origin ||
        allowedOrigins.includes(normalizedOrigin)
      ) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  }),
);

// ==========================================
// REQUEST PARSING
// ==========================================
app.use(express.json({ limit: "2mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  }),
);

// ==========================================
// COOKIES
// ==========================================
app.use(cookieParser());

// ==========================================
// COMPRESSION
// ==========================================
app.use(compression());

// ==========================================
// LOGGING
// ==========================================
if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================
app.use(hpp());

// ==========================================
// RATE LIMITING
// ==========================================
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", limiter);



// ==========================================
// HEALTH CHECK
// ==========================================
app.get("/api-docs.json", (req, res) => res.json(openApiDocument));

app.get("/readyz", (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    success: ready,
    database: ready ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NEXORA server is running",
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// API ROUTES
// ==========================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsPath = path.join(__dirname, "..", "uploads");

console.log("📁 Uploads directory:", uploadsPath);
console.log("📁 Uploads exists:", fs.existsSync(uploadsPath));
console.log(
  "📁 Profiles exists:",
  fs.existsSync(path.join(uploadsPath, "profiles")),
);

app.use(
  "/uploads",
  express.static(uploadsPath, {
    index: false,
    setHeaders: (res) => {
      res.setHeader(
        "Cross-Origin-Resource-Policy",
        "cross-origin"
      );
    },
  }),
);
app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/events", eventRoutes);

app.use("/api/settings", settingsRoutes);

app.use("/api/leaderboard", leaderboardRoutes);

app.use("/api/announcements", announcementRoutes);
app.use("/api/audit-logs", auditRoutes);
app.use("/api/achievements", achievementRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/premium", premiumRoutes);
app.use("/api/invitations", invitationRoutes);
app.use("/api/galleries", galleryRoutes);
app.use("/api/vision", visionRoutes);

// ==========================================
// 404 HANDLER
// ==========================================
app.use(notFound);

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================
app.use(errorHandler);

export default app;
