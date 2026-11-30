import express from "express";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { validateObjectId } from "../middleware/validate.middleware.js";
import {
  eventApproval,
  approvalHistory,
  createTeam,
  listTeams,
  joinTeam,
  teamDecision,
  financeList,
  financeCreate,
  sponsors,
  createSponsor,
  packages,
  createPackage,
  deals,
  createDeal,
  wallet,
  addWallet,
  colleges,
  createCollege,
  departments,
  createDepartment,
} from "../controllers/vision.controller.js";

const router = express.Router();

router.use(protect);

router.post(
  "/events/:eventId/approval",
  validateObjectId("eventId"),
  authorize("admin", "organizer"),
  eventApproval,
);
router.get(
  "/events/:eventId/approval-history",
  validateObjectId("eventId"),
  authorize("admin", "organizer"),
  approvalHistory,
);

router.post("/teams", createTeam);
router.get("/events/:eventId/teams", validateObjectId("eventId"), listTeams);
router.post("/teams/:teamId/join", validateObjectId("teamId"), joinTeam);
router.patch("/teams/:teamId/member", validateObjectId("teamId"), teamDecision);

router.get("/finance", authorize("admin", "organizer"), financeList);
router.post("/finance", authorize("admin", "organizer"), financeCreate);

router.get("/sponsors", authorize("admin", "organizer"), sponsors);
router.post("/sponsors", authorize("admin", "organizer"), createSponsor);
router.get(
  "/events/:eventId/sponsorship/packages",
  validateObjectId("eventId"),
  authorize("admin", "organizer"),
  packages,
);
router.post(
  "/events/:eventId/sponsorship/packages",
  validateObjectId("eventId"),
  authorize("admin", "organizer"),
  createPackage,
);
router.get(
  "/events/:eventId/sponsorship/deals",
  validateObjectId("eventId"),
  authorize("admin", "organizer"),
  deals,
);
router.post(
  "/events/:eventId/sponsorship/deals",
  validateObjectId("eventId"),
  authorize("admin", "organizer"),
  createDeal,
);

router.get("/wallet", wallet);
router.post("/wallet", addWallet);

router.get("/colleges", colleges);
router.post("/colleges", authorize("admin"), createCollege);
router.get("/colleges/:collegeId/departments", validateObjectId("collegeId"), departments);
router.post(
  "/colleges/:collegeId/departments",
  validateObjectId("collegeId"),
  authorize("admin"),
  createDepartment,
);

export default router;
