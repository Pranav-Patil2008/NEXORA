import express from "express";

import {
  getRecipients,
  createInvitation,
  getMyInvitations,
  getSentInvitations,
  getInvitationById,
  acceptInvitation,
  declineInvitation,
  cancelInvitation,
  resendInvitation,
  getExternalInvitation,
  respondToExternalInvitation,
} from "../controllers/invitation.controller.js";

import {
  protect,
  authorize,
} from "../middleware/auth.middleware.js";

import {
  validateObjectId,
  validateInvitation,
} from "../middleware/validate.middleware.js";

const router =
  express.Router();

// ======================================================
// PUBLIC EXTERNAL INVITATION ROUTES
// ======================================================
//
// These MUST be before router.use(protect).
//
// Example:
// GET  /api/invitations/public/:token
// POST /api/invitations/public/:token/respond
//
// ======================================================

router.get(
  "/public/:token",
  getExternalInvitation,
);

router.post(
  "/public/:token/respond",
  respondToExternalInvitation,
);

// ======================================================
// PROTECTED ROUTES
// ======================================================

router.use(protect);

// ======================================================
// RECIPIENT SEARCH
// ======================================================

router.get(
  "/recipients",
  authorize(
    "organizer",
    "admin",
  ),
  getRecipients,
);

// ======================================================
// MY INVITATIONS
// ======================================================
//
// Do NOT restrict this to judge/guest.
//
// A participant/organizer/admin can also be
// explicitly invited as a judge or guest.
//
// The controller verifies recipient ownership.
// ======================================================

router.get(
  "/mine",
  getMyInvitations,
);

// ======================================================
// SENT
// ======================================================

router.get(
  "/sent",
  authorize(
    "organizer",
    "admin",
  ),
  getSentInvitations,
);

// ======================================================
// SINGLE INVITATION
// ======================================================

router.get(
  "/:id",
  validateObjectId("id"),
  getInvitationById,
);

// ======================================================
// CREATE
// ======================================================

router.post(
  "/",
  authorize(
    "organizer",
    "admin",
  ),
  validateInvitation,
  createInvitation,
);

// ======================================================
// ACCEPT
// ======================================================

router.patch(
  "/:id/accept",
  validateObjectId("id"),
  acceptInvitation,
);

// ======================================================
// DECLINE
// ======================================================

router.patch(
  "/:id/decline",
  validateObjectId("id"),
  declineInvitation,
);

// ======================================================
// CANCEL
// ======================================================

router.patch(
  "/:id/cancel",
  validateObjectId("id"),
  authorize(
    "organizer",
    "admin",
  ),
  cancelInvitation,
);

// ======================================================
// RESEND
// ======================================================

router.patch(
  "/:id/resend",
  validateObjectId("id"),
  authorize(
    "organizer",
    "admin",
  ),
  resendInvitation,
);

export default router;