import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    registrations: { type: Number, default: 0 },
    attendances: { type: Number, default: 0 },
    feedbacks: { type: Number, default: 0 },
    participations: { type: Number, default: 0 },
    coins: { type: Number, default: 0, min: 0 },
    streak: { type: Number, default: 0, min: 0 },
    lastActivityAt: { type: Date, default: null },
    lastXPReason: { type: String, default: "" },
  },
  { timestamps: true },
);
export default mongoose.model("Engagement", schema);
