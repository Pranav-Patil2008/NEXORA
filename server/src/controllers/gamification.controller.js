import Engagement from "../models/Engagement.js";
import UserAchievement from "../models/UserAchievement.js";
import Achievement from "../models/Achievement.js";
import { xpForNextLevel, xpForLevel } from "../services/gamification.service.js";

export const getGamificationProfile = async (req, res, next) => {
  try {
    const engagement = await Engagement.findOneAndUpdate(
      { userId: req.user.id },
      { $setOnInsert: { userId: req.user.id } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean();
    const [achievements, definitions, higher] = await Promise.all([
      UserAchievement.find({ userId: req.user.id }).sort({ unlockedAt: -1 }).lean(),
      Achievement.find({ active: true }).sort({ points: 1 }).lean(),
      Engagement.countDocuments({ xp: { $gt: engagement.xp } }),
    ]);
    const currentLevelXP = xpForLevel(engagement.level);
    const nextLevelXP = xpForNextLevel(engagement.level);
    const progress = nextLevelXP > currentLevelXP
      ? Math.min(100, Math.round(((engagement.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100))
      : 100;
    const earned = new Set(achievements.map((a) => a.achievementKey));
    const quests = [
      { id: "register", title: "Join a campus challenge", description: "Register for an event.", reward: 5, done: engagement.registrations > 0 },
      { id: "attend", title: "Show up & play", description: "Check in to an event.", reward: 20, done: engagement.attendances > 0 },
      { id: "feedback", title: "Give your squad feedback", description: "Submit event feedback.", reward: 5, done: engagement.feedbacks > 0 },
      { id: "badge", title: "Unlock a badge", description: "Complete an achievement.", reward: 50, done: achievements.length > 0 },
    ];
    res.json({ success: true, data: {
      ...engagement,
      rank: higher + 1,
      currentLevelXP,
      nextLevelXP,
      progress,
      achievements,
      achievementCount: achievements.length,
      totalAchievements: definitions.length,
      quests,
      earnedKeys: [...earned],
    }});
  } catch (error) { next(error); }
};

export const getGamificationLeaderboard = async (req, res, next) => {
  try {
    const rows = await Engagement.find({}).sort({ xp: -1 }).limit(50)
      .populate("userId", "firstName lastName role photo").lean();
    res.json({ success: true, data: rows.map((row, index) => ({
      rank: index + 1, xp: row.xp, level: row.level, streak: row.streak || 0, coins: row.coins || 0,
      user: row.userId,
    })) });
  } catch (error) { next(error); }
};
