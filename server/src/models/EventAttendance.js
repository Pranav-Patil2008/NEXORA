import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AttendanceSession",
      required: true,
    },
    checkInAt: { type: Date, default: Date.now },
    method: { type: String, enum: ["qr", "manual"], default: "qr" },
  },
  { timestamps: true },
);
schema.index({ eventId: 1, userId: 1 }, { unique: true });
export default mongoose.model("EventAttendance", schema);
