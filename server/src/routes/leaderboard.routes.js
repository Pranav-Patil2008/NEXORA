import express from "express";
import {
  getEventLeaderboard,
  getParticipantScore,
  updateParticipantScore,
  getTopPerformers,
  getCollegeLeaderboard,
} from "../controllers/leaderboard.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import {
  validateObjectId,
  validateScore,
} from "../middleware/validate.middleware.js";

const router = express.Router();

router.get("/event/:eventId", validateObjectId("eventId"), getEventLeaderboard);
router.get("/top", getTopPerformers);
router.get("/colleges", getCollegeLeaderboard);

router.get(
  "/event/:eventId/user/:userId",
  protect,
  validateObjectId("eventId"),
  validateObjectId("userId"),
  getParticipantScore,
);

router.put(
  "/event/:eventId/user/:userId",
  protect,
  authorize("admin", "organizer"),
  validateObjectId("eventId"),
  validateObjectId("userId"),
  validateScore,
  updateParticipantScore,
);

export default router;
