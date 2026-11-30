import Achievement from "../models/Achievement.js";
import UserAchievement from "../models/UserAchievement.js";
import { createNotification } from "../utils/notify.utils.js";
import { awardXP } from "./gamification.service.js";

export const ACHIEVEMENTS = [
  {
    key: "FIRST_EVENT",
    name: "First Event",
    description: "Registered for your first NEXORA event.",
    icon: "🎟️",
    points: 50,
  },
  {
    key: "EVENT_MASTER",
    name: "Event Master",
    description: "Participated in 10 events.",
    icon: "🔥",
    points: 200,
  },
  {
    key: "SCORE_1000",
    name: "Point Collector",
    description: "Reached 1,000 points on an event leaderboard.",
    icon: "⚡",
    points: 250,
  },
  {
    key: "TOP_THREE",
    name: "Podium Finisher",
    description: "Finished in the top three of an event leaderboard.",
    icon: "🥉",
    points: 300,
  },
];

export const seedAchievements = async () => {
  for (const achievement of ACHIEVEMENTS) {
    await Achievement.updateOne(
      { key: achievement.key },
      { $setOnInsert: achievement },
      { upsert: true },
    );
  }
};

export const unlockAchievement = async ({ userId, key, metadata = {} }) => {
  const achievement = await Achievement.findOne({ key, active: true }).lean();
  if (!achievement) return null;

  const result = await UserAchievement.updateOne(
    { userId, achievementKey: key },
    { $setOnInsert: { userId, achievementKey: key, metadata } },
    { upsert: true },
  );

  const created = result.upsertedCount === 1;
  if (created) {
    await awardXP({ userId, amount: achievement.points, reason: `achievement:${key}` });
    await createNotification({
      userId,
      type: "achievement",
      title: `${achievement.icon} Achievement unlocked!`,
      message: `${achievement.name}: ${achievement.description}`,
      link: "/profile",
      data: { achievementKey: key, points: achievement.points },
    });
  }
  return achievement;
};
