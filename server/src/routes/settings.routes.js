import express from "express";

import {
  getUserSettings,
  updateUserSettings,
  getSystemSettings,
  updateSystemSettings,
} from "../controllers/settings.controller.js";

import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// ================================
// ALL SETTINGS ROUTES ARE PROTECTED
// ================================

router.use(protect);

// ================================
// USER SETTINGS
// ================================

router.get("/user", getUserSettings);
router.put("/user", updateUserSettings);

// ================================
// SYSTEM SETTINGS - ADMIN ONLY
// ================================

router.get("/system", authorize("admin"), getSystemSettings);

router.put("/system", authorize("admin"), updateSystemSettings);

export default router;
