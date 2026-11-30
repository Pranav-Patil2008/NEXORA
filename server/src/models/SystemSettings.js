import mongoose from "mongoose";

const systemSettingsSchema = new mongoose.Schema(
  {
    platformName: { type: String, default: "NEXORA", trim: true, maxlength: 80 },
    supportEmail: { type: String, default: "", trim: true, lowercase: true },
    timezone: { type: String, default: "Asia/Kolkata" },
    maxUsersPerEvent: { type: Number, default: 100, min: 1, max: 100000 },
    enableRegistration: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    emailVerificationRequired: { type: Boolean, default: false },
    defaultUserRole: { type: String, enum: ["participant", "organizer", "admin"], default: "participant" },
    allowGuestAccess: { type: Boolean, default: true },
    enableNotifications: { type: Boolean, default: true },
    enableAI: { type: Boolean, default: true },
    allowPublicProfiles: { type: Boolean, default: true },
    defaultEventStatus: { type: String, enum: ["draft", "pending_approval", "published"], default: "pending_approval" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

export default mongoose.model("SystemSettings", systemSettingsSchema);
