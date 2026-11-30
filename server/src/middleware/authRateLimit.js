import rateLimit from "express-rate-limit";

const makeLimiter = (max, message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? max : Math.max(max * 3, 30),
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, code: "AUTH_RATE_LIMITED", message },
});

export const loginRateLimit = makeLimiter(10, "Too many failed login attempts. Please try again later.");
export const registerRateLimit = makeLimiter(5, "Too many registration attempts. Please try again later.");
export const recoveryRateLimit = makeLimiter(5, "Too many recovery attempts. Please try again later.");
export const googleRateLimit = makeLimiter(10, "Too many Google authentication attempts. Please try again later.");
