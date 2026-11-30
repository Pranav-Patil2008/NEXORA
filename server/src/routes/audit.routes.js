import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { getAuditLogs } from "../controllers/audit.controller.js";

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/", getAuditLogs);

export default router;
