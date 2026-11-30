import Notification from "../models/Notification.js";
import UserSettings from "../models/UserSettings.js";

/**
 * Create an in-app notification for a user, honoring their
 * Settings > Notifications > "push" (in-app) preference.
 *
 * This was previously done with a raw `Notification.create(...)` call
 * at each site, which meant the notification preference toggle in
 * Settings had no effect anywhere in the app. Routing every
 * notification through this helper makes that setting actually work.
 *
 * @param {Object} params
 * @param {String|import('mongoose').Types.ObjectId} params.userId
 * @param {"system"|"event"|"achievement"|"leaderboard"|"certificate"} params.type
 * @param {String} params.title
 * @param {String} params.message
 * @param {String} [params.link]
 * @param {Object} [params.data]
 * @returns {Promise<import('mongoose').Document|null>} the created notification, or null if suppressed
 */
export const createNotification = async ({
  userId,
  type = "system",
  title,
  message,
  link = "",
  data = {},
}) => {
  if (!userId || !title || !message) return null;

  const settings = await UserSettings.findOne({
    userId: userId.toString(),
  }).select("notification.push");

  // Default to enabled when the user has no settings document yet.
  const pushEnabled = settings ? settings.notification?.push !== false : true;
  if (!pushEnabled) return null;

  return Notification.create({ userId, type, title, message, link, data });
};

export default createNotification;
