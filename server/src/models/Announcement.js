import mongoose from "mongoose";

export const ANNOUNCEMENT_STATUSES = ["DRAFT", "SCHEDULED", "PUBLISHED", "EXPIRED", "ARCHIVED"];

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: [true, "Announcement title is required"], trim: true, maxlength: [100, "Announcement title cannot exceed 100 characters"] },
  content: { type: String, required: [true, "Announcement content is required"], trim: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  creatorName: { type: String, required: true },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  status: { type: String, enum: ANNOUNCEMENT_STATUSES, default: "DRAFT", index: true },
  scheduledAt: { type: Date, default: null },
  expiresAt: { type: Date, default: null },
}, { timestamps: true });

announcementSchema.index({ status: 1, createdAt: -1 });
announcementSchema.index({ eventId: 1, status: 1, createdAt: -1 });

export default mongoose.model("Announcement", announcementSchema);
