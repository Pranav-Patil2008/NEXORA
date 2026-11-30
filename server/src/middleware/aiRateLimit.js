import rateLimit from "express-rate-limit";

export const aiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 20 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: "AI_RATE_LIMITED",
    message: "AI usage limit reached. Please try again later.",
  },
});
