import UserAchievement from "../models/UserAchievement.js";
import Achievement from "../models/Achievement.js";
import User from "../models/User.js";
import { unlockAchievement } from "../services/achievement.service.js";
import { writeAuditLog } from "../utils/audit.utils.js";

export const getMyAchievements = async (req, res, next) => {
  try {
    const achievements = await UserAchievement.find({ userId: req.user.id })
      .sort({ unlockedAt: -1 })
      .lean();
    const definitions = await Achievement.find({ active: true }).lean();
    const map = new Map(definitions.map((item) => [item.key, item]));
    res.json({
      success: true,
      count: achievements.length,
      data: achievements.map((item) => ({
        ...item,
        achievement: map.get(item.achievementKey) || null,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getAchievementDefinitions = async (_req, res, next) => {
  try {
    res.json({
      success: true,
      data: await Achievement.find({ active: true }).sort({ points: 1 }).lean(),
    });
  } catch (error) {
    next(error);
  }
};

export const adminListAchievements = async (_req, res, next) => {
  try {
    const items = await Achievement.find({}).sort({ active: -1, createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

const normalizeAchievement = (body = {}) => ({
  key: String(body.key || "").trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_"),
  name: String(body.name || "").trim(),
  description: String(body.description || "").trim(),
  icon: String(body.icon || "🏆").trim().slice(0, 8),
  points: Math.max(0, Number(body.points) || 0),
  active: body.active !== false,
});

export const adminCreateAchievement = async (req, res, next) => {
  try {
    const data = normalizeAchievement(req.body);
    if (!data.key || data.key.length < 3 || data.key.length > 80) {
      return res.status(400).json({ success: false, message: "Achievement key must be 3–80 characters." });
    }
    if (!data.name || data.name.length > 120) {
      return res.status(400).json({ success: false, message: "Achievement name is required and must be <= 120 characters." });
    }
    if (!data.description || data.description.length > 500) {
      return res.status(400).json({ success: false, message: "Achievement description is required and must be <= 500 characters." });
    }
    const exists = await Achievement.exists({ key: data.key });
    if (exists) return res.status(409).json({ success: false, message: "An achievement with this key already exists." });

    const achievement = await Achievement.create(data);
    await writeAuditLog({
      req,
      action: "ACHIEVEMENT_CREATED",
      entity: "Achievement",
      entityId: achievement._id,
      metadata: { key: achievement.key, name: achievement.name, points: achievement.points },
    });
    res.status(201).json({ success: true, data: achievement });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateAchievement = async (req, res, next) => {
  try {
    const achievement = await Achievement.findById(req.params.id);
    if (!achievement) return res.status(404).json({ success: false, message: "Achievement not found." });

    const data = normalizeAchievement({ ...achievement.toObject(), ...req.body });
    if (!data.name || !data.description) {
      return res.status(400).json({ success: false, message: "Achievement name and description are required." });
    }
    if (data.key !== achievement.key) {
      const conflict = await Achievement.exists({ key: data.key, _id: { $ne: achievement._id } });
      if (conflict) return res.status(409).json({ success: false, message: "Another achievement already uses that key." });
    }

    Object.assign(achievement, data);
    await achievement.save();
    await writeAuditLog({
      req,
      action: "ACHIEVEMENT_UPDATED",
      entity: "Achievement",
      entityId: achievement._id,
      metadata: { key: achievement.key, active: achievement.active },
    });
    res.json({ success: true, data: achievement });
  } catch (error) {
    next(error);
  }
};

export const adminArchiveAchievement = async (req, res, next) => {
  try {
    const achievement = await Achievement.findByIdAndUpdate(
      req.params.id,
      { $set: { active: false } },
      { new: true, runValidators: true },
    );
    if (!achievement) return res.status(404).json({ success: false, message: "Achievement not found." });
    await writeAuditLog({
      req,
      action: "ACHIEVEMENT_ARCHIVED",
      entity: "Achievement",
      entityId: achievement._id,
      metadata: { key: achievement.key },
    });
    res.json({ success: true, data: achievement });
  } catch (error) {
    next(error);
  }
};

export const adminAwardAchievement = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select("_id firstName lastName email role");
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    const achievement = await Achievement.findOne({ key: String(req.body?.achievementKey || "").trim().toUpperCase(), active: true }).lean();
    if (!achievement) return res.status(404).json({ success: false, message: "Active achievement not found." });

    const awarded = await unlockAchievement({
      userId: user._id,
      key: achievement.key,
      metadata: { source: "admin", note: String(req.body?.note || "").trim().slice(0, 500) },
    });
    if (!awarded) return res.status(400).json({ success: false, message: "Achievement could not be awarded." });

    await writeAuditLog({
      req,
      action: "ACHIEVEMENT_AWARDED",
      entity: "UserAchievement",
      metadata: { userId: user._id, achievementKey: achievement.key },
    });
    res.status(201).json({ success: true, data: { user, achievement } });
  } catch (error) {
    next(error);
  }
};

export const adminRevokeAchievement = async (req, res, next) => {
  try {
    const achievementKey = String(req.body?.achievementKey || "").trim().toUpperCase();
    if (!achievementKey) return res.status(400).json({ success: false, message: "Achievement key is required." });

    const result = await UserAchievement.deleteOne({
      userId: req.params.userId,
      achievementKey,
    });
    if (!result.deletedCount) return res.status(404).json({ success: false, message: "User achievement was not found." });

    await writeAuditLog({
      req,
      action: "ACHIEVEMENT_REVOKED",
      entity: "UserAchievement",
      metadata: { userId: req.params.userId, achievementKey },
    });
    res.json({ success: true, message: "Achievement revoked." });
  } catch (error) {
    next(error);
  }
};
