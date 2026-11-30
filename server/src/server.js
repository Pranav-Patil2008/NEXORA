import "dotenv/config";

import http from "http";

import app, { attachSocket } from "./app.js";
import connectDB from "./config/db.js";
import initializeSocket from "./sockets/socket.js";
import { seedAchievements } from "./services/achievement.service.js";
import Announcement from "./models/Announcement.js";

const PORT = process.env.PORT || 8011;

const assertRuntimeConfig = () => {
  const requiredSecrets = ["JWT_SECRET", "JWT_REFRESH_SECRET"];
  const missing = requiredSecrets.filter((name) => {
    const value = String(process.env[name] || "").trim();
    return value.length < 32 || /replace-with|change-me|your_/i.test(value);
  });

  if (missing.length) {
    throw new Error(
      `Missing/weak authentication secrets: ${missing.join(", ")}. Set strong random values (32+ characters) before starting NEXORA.`,
    );
  }

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MongoDB connection string is missing. Set MONGODB_URI or MONGO_URI.");
  }
};

const server = http.createServer(app);

// Initialize Socket.IO and make io/leaderboardIO available to every
// request via req.io / req.leaderboardIO (see app.js for why this must
// happen through attachSocket rather than a late-registered app.use()).
const { io, leaderboardIO } = initializeSocket(server);
attachSocket(io, leaderboardIO);

const startServer = async () => {
  try {
    assertRuntimeConfig();
    // Connect to MongoDB first
    await connectDB();
    // One-time compatibility migration for announcements created before the canonical status lifecycle.
    await Announcement.updateMany({ status: { $exists: false }, isPublished: true }, { $set: { status: "PUBLISHED" }, $unset: { isPublished: 1 } });
    await Announcement.updateMany({ status: { $exists: false }, isPublished: { $ne: true } }, { $set: { status: "DRAFT" }, $unset: { isPublished: 1 } });
    await seedAchievements();

    server.listen(PORT, () => {
      console.log("");
      console.log("========================================");
      console.log("            NEXORA SERVER");
      console.log("========================================");
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/health`);
      console.log(`Socket: http://localhost:${PORT}/socket.io/`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("========================================");
      console.log("");
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Handle unexpected errors
process.on("unhandledRejection", (error) => {
  console.error("Unhandled Promise Rejection:", error);

  server.close(() => {
    process.exit(1);
  });
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down server...`);

  server.close(() => {
    console.log("HTTP server closed");
    process.exit(0);
  });
};

startServer();
