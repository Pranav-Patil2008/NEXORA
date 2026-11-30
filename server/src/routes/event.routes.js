import express from "express";
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelRegistration,
  getEventParticipants,
  exportEventParticipants,
  cloneEvent,
  getMyWaitlistStatus,
  leaveWaitlist,
  getEventWaitlist,
} from "../controllers/event.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import {
  validateObjectId,
  validateEvent,
  validateEventUpdate,
  validateRegistration,
} from "../middleware/validate.middleware.js";

const router = express.Router();

router.get("/", getAllEvents);
router.get("/:id", protect, validateObjectId("id"), getEventById);

router.post(
  "/",
  protect,
  authorize("organizer", "admin"),
  validateEvent,
  createEvent,
);

router.put(
  "/:id",
  protect,
  authorize("organizer", "admin"),
  validateObjectId("id"),
  validateEventUpdate,
  updateEvent,
);

router.delete("/:id", protect, authorize("organizer", "admin"), validateObjectId("id"), deleteEvent);

router.post(
  "/:id/register",
  protect,
  validateObjectId("id"),
  validateRegistration,
  registerForEvent,
);

router.delete(
  "/:id/register",
  protect,
  validateObjectId("id"),
  cancelRegistration,
);

router.get(
  "/:id/participants",
  protect,
  authorize("organizer", "admin"),
  validateObjectId("id"),
  getEventParticipants,
);

router.get(
  "/:id/participants/export",
  protect,
  authorize("organizer", "admin"),
  validateObjectId("id"),
  exportEventParticipants,
);

router.post(
  "/:id/clone",
  protect,
  authorize("organizer", "admin"),
  validateObjectId("id"),
  cloneEvent,
);

router.get(
  "/:id/waitlist/me",
  protect,
  validateObjectId("id"),
  getMyWaitlistStatus,
);

router.delete("/:id/waitlist", protect, validateObjectId("id"), leaveWaitlist);

router.get("/:id/waitlist", protect, authorize("organizer", "admin"), validateObjectId("id"), getEventWaitlist);

export default router;
