import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import {
  issueCertificate,
  getMyCertificates,
  verifyCertificate,
} from "../controllers/certificate.controller.js";
import { validateObjectId } from "../middleware/validate.middleware.js";
const router = express.Router();
router.get("/verify/:certificateId", verifyCertificate);
router.get("/me", protect, getMyCertificates);
router.post(
  "/event/:eventId/user/:userId",
  protect,
  authorize("organizer", "admin"),
  validateObjectId("eventId"),
  validateObjectId("userId"),
  issueCertificate,
);
export default router;
