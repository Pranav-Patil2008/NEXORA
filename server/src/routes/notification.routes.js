import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../controllers/notification.controller.js";
import { validateObjectId } from "../middleware/validate.middleware.js";
const router = express.Router();
router.get("/", protect, getNotifications);
router.patch("/read-all", protect, markAllNotificationsRead);
router.patch(
  "/:id/read",
  protect,
  validateObjectId("id"),
  markNotificationRead,
);
export default router;
