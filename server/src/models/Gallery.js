import mongoose from "mongoose";
const gallerySchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, unique: true, index: true },
  title: { type: String, trim: true, maxlength: 150, default: "Event Gallery" },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  coverImage: { type: String, default: "" },
}, { timestamps: true });
export default mongoose.model("Gallery", gallerySchema);
