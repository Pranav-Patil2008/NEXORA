import mongoose from "mongoose";
const galleryImageSchema = new mongoose.Schema({
  gallery: { type: mongoose.Schema.Types.ObjectId, ref: "Gallery", required: true, index: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  imageUrl: { type: String, required: true },
  caption: { type: String, trim: true, maxlength: 300, default: "" },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });
galleryImageSchema.index({ gallery: 1, createdAt: -1 });
export default mongoose.model("GalleryImage", galleryImageSchema);
