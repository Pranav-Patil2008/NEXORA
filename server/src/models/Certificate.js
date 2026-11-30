import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    participantName: { type: String, required: true, trim: true },
    eventTitle: { type: String, required: true, trim: true },
    rank: { type: Number, min: 1, default: null },
    score: { type: Number, min: 0, default: 0 },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    issuedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ["valid", "revoked"], default: "valid" },
  },
  { timestamps: true },
);

certificateSchema.index({ userId: 1, eventId: 1 }, { unique: true });

export default mongoose.model("Certificate", certificateSchema);
