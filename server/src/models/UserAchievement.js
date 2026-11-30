import mongoose from "mongoose";

const userAchievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    achievementKey: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    unlockedAt: { type: Date, default: Date.now },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

userAchievementSchema.index({ userId: 1, achievementKey: 1 }, { unique: true });

export default mongoose.model("UserAchievement", userAchievementSchema);
