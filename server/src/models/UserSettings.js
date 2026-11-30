import mongoose from "mongoose";

const userSettingsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    notification: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      digest: { type: String, enum: ["instant", "daily", "weekly", "off"], default: "instant" },
    },
    privacy: {
      profileVisibility: { type: Boolean, default: true },
      eventParticipation: { type: Boolean, default: true },
      publicPortfolio: { type: Boolean, default: true },
    },
    preferences: {
      theme: { type: String, enum: ["system", "light", "dark"], default: "system" },
      language: { type: String, enum: ["en", "mr", "hi"], default: "en" },
      compactMode: { type: Boolean, default: false },
      timezone: { type: String, default: "Asia/Kolkata" },
    },
    eventReminders: { type: Boolean, default: true },
    registrationUpdates: { type: Boolean, default: true },
    certificateNotifications: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("UserSettings", userSettingsSchema);
