import express from "express";
import {
  register,
  login,
  getCurrentUser,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  updateProfile,
  googleAuth,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import {
  validateRegister,
  validateLogin,
} from "../middleware/validate.middleware.js";
import { uploadProfilePhoto } from "../middleware/upload.js";
import { loginRateLimit, registerRateLimit, recoveryRateLimit, googleRateLimit } from "../middleware/authRateLimit.js";


const router = express.Router();

router.post("/register", registerRateLimit, validateRegister, register);
router.post("/login", loginRateLimit, validateLogin, login);
router.post("/refresh-token", refreshToken);
router.post("/forgot-password", recoveryRateLimit, forgotPassword);
router.post("/reset-password/:token", recoveryRateLimit, resetPassword);
router.post("/google", googleRateLimit, googleAuth);

router.get("/me", protect, getCurrentUser);
router.post("/logout", protect, logout);
router.put(
  "/profile",
  protect,
  uploadProfilePhoto.single("photo"),
  updateProfile
);

export default router;
