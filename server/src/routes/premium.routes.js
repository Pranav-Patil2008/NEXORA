import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { aiRateLimit } from "../middleware/aiRateLimit.js";
import { validateObjectId } from "../middleware/validate.middleware.js";
import {
  startAttendance,
  checkIn,
  attendanceSummary,
  upsertFeedback,
  feedbackSummary,
  listComments,
  addComment,
  engagementMe,
  recommendations,
  aiAssistant,
  getAIHistory,
} from "../controllers/premium.controller.js";
const router = express.Router();
router.post(
  "/events/:id/attendance/start",
  protect,
  validateObjectId("id"),
  authorize("organizer", "admin"),
  startAttendance,
);
router.post("/events/check-in", protect, checkIn);
router.get("/events/:id/attendance/summary", protect, validateObjectId("id"), attendanceSummary);
router.post("/events/:id/feedback", protect, validateObjectId("id"), upsertFeedback);
router.get("/events/:id/feedback", protect, validateObjectId("id"), feedbackSummary);
router.get("/events/:id/comments", protect, validateObjectId("id"), listComments);
router.post("/events/:id/comments", protect, validateObjectId("id"), addComment);
router.get("/engagement/me", protect, engagementMe);
router.get("/recommendations", protect, recommendations);
router.get("/assistant/history", protect, getAIHistory);
router.post("/assistant", protect, aiRateLimit, aiAssistant);
export default router;
