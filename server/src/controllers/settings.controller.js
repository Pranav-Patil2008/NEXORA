import UserSettings from "../models/UserSettings.js";
import SystemSettings from "../models/SystemSettings.js";

const USER_DEFAULTS = {
  notification: { email: true, push: true, sms: false, digest: "instant" },
  privacy: { profileVisibility: true, eventParticipation: true, publicPortfolio: true },
  preferences: { theme: "system", language: "en", compactMode: false, timezone: "Asia/Kolkata" },
  eventReminders: true,
  registrationUpdates: true,
  certificateNotifications: true,
};

const SYSTEM_DEFAULTS = {
  platformName: "NEXORA",
  supportEmail: "",
  timezone: "Asia/Kolkata",
  maxUsersPerEvent: 100,
  enableRegistration: true,
  maintenanceMode: false,
  emailVerificationRequired: false,
  defaultUserRole: "participant",
  allowGuestAccess: true,
  enableNotifications: true,
  enableAI: true,
  allowPublicProfiles: true,
  defaultEventStatus: "pending_approval",
};

const pick = (body, allowed) => Object.fromEntries(Object.entries(body || {}).filter(([key]) => allowed.includes(key)));

export const getUserSettings = async (req, res, next) => {
  try {
    const userId = req.user._id;
    let settings = await UserSettings.findOne({ userId });
    if (!settings) settings = await UserSettings.create({ userId, ...USER_DEFAULTS });
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};

export const updateUserSettings = async (req, res, next) => {
  try {
    const allowed = ["notification", "privacy", "preferences", "eventReminders", "registrationUpdates", "certificateNotifications"];
    const patch = pick(req.body, allowed);
    let settings = await UserSettings.findOne({ userId: req.user._id });
    if (!settings) settings = new UserSettings({ userId: req.user._id, ...USER_DEFAULTS });

    for (const section of ["notification", "privacy", "preferences"]) {
      if (patch[section]) settings[section] = { ...(settings[section]?.toObject?.() || settings[section] || {}), ...patch[section] };
    }
    for (const key of ["eventReminders", "registrationUpdates", "certificateNotifications"]) {
      if (typeof patch[key] === "boolean") settings[key] = patch[key];
    }
    await settings.save();
    res.json({ success: true, message: "Preferences saved successfully", data: settings });
  } catch (error) { next(error); }
};

export const getSystemSettings = async (req, res, next) => {
  try {
    let settings = await SystemSettings.findOne({}).populate("updatedBy", "firstName lastName email");
    if (!settings) settings = await SystemSettings.create({ ...SYSTEM_DEFAULTS, updatedBy: req.user._id });
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};

export const updateSystemSettings = async (req, res, next) => {
  try {
    const allowed = Object.keys(SYSTEM_DEFAULTS);
    const patch = pick(req.body, allowed);
    if (patch.maxUsersPerEvent !== undefined) {
      patch.maxUsersPerEvent = Number(patch.maxUsersPerEvent);
      if (!Number.isInteger(patch.maxUsersPerEvent) || patch.maxUsersPerEvent < 1) {
        return res.status(400).json({ success: false, message: "Maximum users per event must be a positive integer." });
      }
    }
    if (patch.supportEmail && !/^\S+@\S+\.\S+$/.test(patch.supportEmail)) {
      return res.status(400).json({ success: false, message: "Please provide a valid support email." });
    }
    let settings = await SystemSettings.findOne({});
    if (!settings) settings = new SystemSettings({ ...SYSTEM_DEFAULTS });
    for (const [key, value] of Object.entries(patch)) settings[key] = value;
    settings.updatedBy = req.user._id;
    await settings.save();
    settings = await settings.populate("updatedBy", "firstName lastName email");
    res.json({ success: true, message: "System settings saved successfully", data: settings });
  } catch (error) { next(error); }
};
