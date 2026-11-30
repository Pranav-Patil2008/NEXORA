import mongoose from "mongoose";

// One document per (event, user) pair. `position` is derived at read
// time from `createdAt` order rather than stored, so it never drifts.
const waitlistSchema = new mongoose.Schema(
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
    name: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    college: { type: String, trim: true, maxlength: 150 },
  },
  { timestamps: true },
);

waitlistSchema.index({ eventId: 1, userId: 1 }, { unique: true });
waitlistSchema.index({ eventId: 1, createdAt: 1 });

export default mongoose.model("Waitlist", waitlistSchema);
