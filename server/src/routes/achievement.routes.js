import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { validateObjectId } from "../middleware/validate.middleware.js";
import {
  getMyAchievements,
  getAchievementDefinitions,
  adminListAchievements,
  adminCreateAchievement,
  adminUpdateAchievement,
  adminArchiveAchievement,
  adminAwardAchievement,
  adminRevokeAchievement,
} from "../controllers/achievement.controller.js";
import { getGamificationProfile, getGamificationLeaderboard } from "../controllers/gamification.controller.js";

const router = express.Router();

router.get("/definitions", getAchievementDefinitions);
router.get("/profile", protect, getGamificationProfile);
router.get("/leaderboard", protect, getGamificationLeaderboard);
router.get("/me", protect, getMyAchievements);

router.use("/admin", protect, authorize("admin"));
router.get("/admin", adminListAchievements);
router.post("/admin", adminCreateAchievement);
router.put("/admin/:id", validateObjectId("id"), adminUpdateAchievement);
router.delete("/admin/:id", validateObjectId("id"), adminArchiveAchievement);
router.post("/admin/users/:userId/award", validateObjectId("userId"), adminAwardAchievement);
router.post("/admin/users/:userId/revoke", validateObjectId("userId"), adminRevokeAchievement);

export default router;
