import Engagement from "../models/Engagement.js";

export const xpForLevel = (level) => Math.max(0, (Number(level) - 1) ** 2 * 100);
export const xpForNextLevel = (level) => Math.max(100, Number(level) ** 2 * 100);
export const calculateLevel = (xp) => Math.max(1, Math.floor(Math.sqrt(Math.max(0, Number(xp) || 0) / 100)) + 1);

export const awardXP = async ({ userId, amount = 0, reason = "activity" }) => {
  const delta = Math.max(0, Math.floor(Number(amount) || 0));
  const now = new Date();
  const engagement = await Engagement.findOne({ userId });
  const current = engagement || new Engagement({ userId });
  const previousActivity = current.lastActivityAt ? new Date(current.lastActivityAt) : null;
  const today = now.toDateString();
  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);

  current.xp += delta;
  current.coins += Math.floor(delta / 5);
  if (!previousActivity || previousActivity.toDateString() === today) {
    current.streak = Math.max(1, current.streak || 0);
  } else if (previousActivity.toDateString() === yesterday.toDateString()) {
    current.streak = Math.max(1, current.streak || 0) + 1;
  } else {
    current.streak = 1;
  }
  current.lastActivityAt = now;
  current.lastXPReason = reason;
  current.level = calculateLevel(current.xp);
  await current.save();
  return current;
};
