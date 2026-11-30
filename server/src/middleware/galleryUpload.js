import multer from "multer";
import path from "path";
import fs from "fs";
const uploadDir = path.join(process.cwd(), "uploads", "gallery");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({ destination: (_req, _file, cb) => cb(null, uploadDir), filename: (req, file, cb) => cb(null, `gallery-${req.params.eventId || "event"}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname).toLowerCase()}`) });
const fileFilter = (_req, file, cb) => cb(null, ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.mimetype));
export const uploadGalleryImages = multer({ storage, fileFilter, limits: { fileSize: 8 * 1024 * 1024, files: 20 } });
