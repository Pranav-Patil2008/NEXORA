import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  getAnnouncementsByEvent,
} from "../controllers/announcement.controller.js";
import { validateObjectId } from "../middleware/validate.middleware.js";

const router = express.Router();

router.get("/", getAllAnnouncements);
router.get(
  "/event/:eventId",
  validateObjectId("eventId"),
  getAnnouncementsByEvent,
);
router.get("/:id", validateObjectId("id"), getAnnouncementById);

router.use(protect);

router.post("/", authorize("admin", "organizer"), createAnnouncement);

router.put("/:id", validateObjectId("id"), updateAnnouncement);
router.delete("/:id", validateObjectId("id"), deleteAnnouncement);

export default router;
