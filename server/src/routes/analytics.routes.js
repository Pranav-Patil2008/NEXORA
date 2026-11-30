import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import {
  getAdminAnalytics,
  getOrganizerAnalytics,
} from "../controllers/analytics.controller.js";

const router = express.Router();

router.get("/admin", protect, authorize("admin"), getAdminAnalytics);
router.get(
  "/organizer",
  protect,
  authorize("organizer", "admin"),
  getOrganizerAnalytics,
);

export default router;
