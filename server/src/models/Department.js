import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    code: { type: String, trim: true, uppercase: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
schema.index({ collegeId: 1, code: 1 }, { unique: true, sparse: true });
export default mongoose.model("Department", schema);
