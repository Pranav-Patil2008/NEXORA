import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant", "system"],
      required: true,
    },
    content: {
      type: String,
      maxlength: 20000,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "NEXORA Smart Hub",
      maxlength: 120,
    },
    messages: {
      type: [messageSchema],
      default: [],
    },
    context: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    previousInteractionId: {
      type: String,
      default: "",
      index: true,
    },
  },
  { timestamps: true },
);

schema.index({ userId: 1, updatedAt: -1 });

export default mongoose.model("AIConversation", schema);
