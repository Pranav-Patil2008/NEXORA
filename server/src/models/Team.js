import mongoose from "mongoose";
const memberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["invited", "pending", "accepted", "declined"],
      default: "pending",
    },
    joinedAt: { type: Date, default: null },
  },
  { _id: false },
);
const schema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    leaderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: { type: [memberSchema], default: [] },
    qrToken: { type: String, unique: true, index: true },
    status: {
      type: String,
      enum: ["forming", "ready", "submitted", "disqualified"],
      default: "forming",
    },
  },
  { timestamps: true },
);
schema.index({ eventId: 1, name: 1 }, { unique: true });
export default mongoose.model("Team", schema);
