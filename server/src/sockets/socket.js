import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const getAllowedOrigins = () =>
  (process.env.CLIENT_URLS || process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  const leaderboardIO = io.of("/leaderboard");

  leaderboardIO.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id role college");

      if (!user) return next(new Error("User no longer exists"));

      socket.user = user;
      next();
    } catch (error) {
      next(
        new Error(
          error.name === "TokenExpiredError"
            ? "Token expired"
            : "Invalid authentication token",
        ),
      );
    }
  });

  leaderboardIO.on("connection", (socket) => {
    socket.on("join-event", (eventId) => {
      if (typeof eventId !== "string" || !eventId.trim()) return;
      socket.join(`event-${eventId}`);
    });

    socket.on("leave-event", (eventId) => {
      if (typeof eventId !== "string" || !eventId.trim()) return;
      socket.leave(`event-${eventId}`);
    });
  });

  return { io, leaderboardIO };
};

export default initializeSocket;
