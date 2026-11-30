import crypto from "crypto";

import Invitation from "../models/Invitation.js";
import Event from "../models/Event.js";
import User from "../models/User.js";

import { createNotification } from "../utils/notify.utils.js";
import { writeAuditLog } from "../utils/audit.utils.js";
import { sendInvitationEmail } from "../utils/email.utils.js";

// ==========================================
// HELPERS
// ==========================================

const isAdmin = (user) => {
  return user?.role === "admin";
};

const isOwner = (event, user) => {
  return (
    event?.createdBy?.toString() === user?._id?.toString() ||
    isAdmin(user)
  );
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    String(email || "").trim(),
  );
};

const generateInvitationToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashInvitationToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(String(token))
    .digest("hex");
};

const publicInvitation = (invitation) => {
  if (!invitation) return null;

  const data =
    typeof invitation.toObject === "function"
      ? invitation.toObject({
          virtuals: true,
        })
      : { ...invitation };

  delete data.__v;
  delete data.inviteTokenHash;

  return data;
};

const expireIfNeeded = async (invitation) => {
  if (
    invitation.status === "pending" &&
    invitation.expiresAt &&
    invitation.expiresAt <= new Date()
  ) {
    invitation.status = "expired";
    invitation.respondedAt = new Date();

    await invitation.save();
  }

  return invitation;
};

const populateInvitation = (query) => {
  return query
    .populate({
      path: "event",
      select:
        "title date location image status organizerName createdBy",
    })
    .populate({
      path: "sender",
      select:
        "firstName lastName email college role photo",
    })
    .populate({
      path: "recipient",
      select:
        "firstName lastName email college role photo",
    });
};

const getRecipientName = (
  recipient,
  providedName = "",
) => {
  const supplied = String(
    providedName || "",
  ).trim();

  if (supplied) {
    return supplied.slice(0, 200);
  }

  const fullName =
    `${recipient?.firstName || ""} ${
      recipient?.lastName || ""
    }`.trim();

  return fullName || "Guest";
};

const getSenderName = (sender) => {
  const name =
    `${sender?.firstName || ""} ${
      sender?.lastName || ""
    }`.trim();

  return name || "NEXORA Organizer";
};

const getFrontendUrl = () => {
  return String(
    process.env.FRONTEND_URL ||
      "http://localhost:5173",
  ).replace(/\/+$/, "");
};

const buildExternalInvitationUrl = (token) => {
  return `${getFrontendUrl()}/invitations/respond/${token}`;
};

const buildRegisteredInvitationUrl = () => {
  return `${getFrontendUrl()}/invitations`;
};

// ==========================================
// SEND INVITATION EMAIL
// ==========================================
//
// IMPORTANT:
// rawInviteToken MUST be passed directly here for
// external invitations.
//
// The raw token is NEVER recovered from MongoDB.
// MongoDB only stores the SHA-256 hash.
// ==========================================

const sendInvitationNotificationEmail = async (
  invitation,
  rawInviteToken = null,
) => {
  if (!invitation?._id) {
    throw new Error(
      "Invalid invitation supplied for email delivery.",
    );
  }

  const full = await populateInvitation(
    Invitation.findById(invitation._id),
  );

  if (!full) {
    throw new Error(
      "Invitation could not be loaded for email delivery.",
    );
  }

  const recipient = full.recipient;
  const event = full.event;
  const sender = full.sender;

  const recipientEmail =
    invitation.recipientEmail ||
    recipient?.email ||
    "";

  const recipientName =
    invitation.recipientName ||
    getRecipientName(recipient);

  if (!recipientEmail) {
    throw new Error(
      "Recipient does not have an email address",
    );
  }

  let invitationUrl =
    buildRegisteredInvitationUrl();

  // ========================================
  // EXTERNAL INVITATION
  // ========================================

  if (!invitation.recipient) {
    if (!rawInviteToken) {
      throw new Error(
        "External invitation token is missing. Generate the raw token before hashing and save only its hash.",
      );
    }

    invitationUrl =
      buildExternalInvitationUrl(
        rawInviteToken,
      );
  }

  // ========================================
  // SEND EMAIL
  // ========================================

  await sendInvitationEmail({
    recipientEmail,
    recipientName,
    senderName: getSenderName(sender),

    eventTitle:
      event?.title || "NEXORA Event",

    eventDate: event?.date
      ? new Date(event.date).toLocaleString()
      : "To be announced",

    eventLocation:
      event?.location ||
      "Location to be announced",

    role: invitation.recipientRole,

    category:
      invitation.guestCategory,

    message:
      invitation.message,

    invitationUrl,

    isExternal:
      !invitation.recipient,
  });
};

// ==========================================
// GET RECIPIENTS
// ==========================================

export const getRecipients = async (
  req,
  res,
  next,
) => {
  try {
    const search = String(
      req.query.search || "",
    )
      .trim()
      .slice(0, 100);

    const role = [
      "judge",
      "guest",
    ].includes(req.query.role)
      ? req.query.role
      : undefined;

    const query = role
      ? { role }
      : {
          role: {
            $in: [
              "participant",
              "organizer",
              "admin",
              "judge",
              "guest",
            ],
          },
        };

    query._id = {
      $ne: req.user._id,
    };

    if (search) {
      query.$or = [
        {
          firstName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          lastName: {
            $regex: search,
            $options: "i",
          },
        },
        {
          email: {
            $regex: search,
            $options: "i",
          },
        },
        {
          college: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    const users = await User.find(query)
      .select(
        "firstName lastName email college role photo",
      )
      .sort({
        firstName: 1,
        lastName: 1,
      })
      .limit(30)
      .lean();

    return res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE INVITATION
// ==========================================

export const createInvitation = async (
  req,
  res,
  next,
) => {
  try {
    const {
      eventId,
      recipientId,
      recipientEmail,
      recipientName = "",
      message = "",
      expiresAt = null,
    } = req.body || {};

    // ========================================
    // BASIC VALIDATION
    // ========================================

    if (!eventId) {
      return res.status(400).json({
        success: false,
        message: "Event is required",
      });
    }

    if (!recipientId && !recipientEmail) {
      return res.status(400).json({
        success: false,
        message:
          "Please select a recipient or enter an email address",
      });
    }

    if (
      recipientEmail &&
      !isValidEmail(recipientEmail)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid email address",
      });
    }

    // ========================================
    // EVENT
    // ========================================

    const event =
      await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (!isOwner(event, req.user)) {
      return res.status(403).json({
        success: false,
        message:
          "You can only invite guests to your own events",
      });
    }

    if (
      ["cancelled", "completed"].includes(
        event.status,
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invitations cannot be sent for this event",
      });
    }

    // ========================================
    // EXPIRATION
    // ========================================

    let parsedExpiresAt = null;

    if (expiresAt) {
      parsedExpiresAt =
        new Date(expiresAt);

      if (
        Number.isNaN(
          parsedExpiresAt.getTime(),
        ) ||
        parsedExpiresAt <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Expiration must be a future date",
        });
      }
    }

    // ========================================
    // FIND REGISTERED USER
    // ========================================

    let recipient = null;

    if (recipientId) {
      if (
        recipientId.toString() ===
        req.user._id.toString()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "You cannot invite yourself",
        });
      }

      recipient =
        await User.findById(
          recipientId,
        ).select(
          "firstName lastName email college role photo",
        );

      if (!recipient) {
        return res.status(404).json({
          success: false,
          message:
            "Recipient user not found",
        });
      }
    }

    // ========================================
    // DETERMINE EMAIL
    // ========================================

    const finalEmail = String(
      recipientEmail ||
        recipient?.email ||
        "",
    )
      .trim()
      .toLowerCase();

    if (!finalEmail) {
      return res.status(400).json({
        success: false,
        message:
          "A real recipient email address is required",
      });
    }

    if (!isValidEmail(finalEmail)) {
      return res.status(400).json({
        success: false,
        message:
          "A valid recipient email address is required",
      });
    }

    // ========================================
    // EMAIL MATCHES REGISTERED USER
    // ========================================

    if (!recipient) {
      recipient =
        await User.findOne({
          email: finalEmail,
        }).select(
          "firstName lastName email college role photo",
        );
    }

    // ========================================
    // SELF INVITATION
    // ========================================

    if (
      recipient &&
      recipient._id.toString() ===
        req.user._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "You cannot invite yourself",
      });
    }

    // ========================================
    // FIND EXISTING INVITATION
    // ========================================

    let existing = null;

    if (recipient) {
      existing =
        await Invitation.findOne({
          event: eventId,
          recipient: recipient._id,
        });
    } else {
      existing =
        await Invitation.findOne({
          event: eventId,
          recipient: null,
          recipientEmail: finalEmail,
        });
    }

    // ========================================
    // EXISTING INVITATION
    // ========================================

    if (existing) {
      await expireIfNeeded(existing);

      if (
        existing.status === "accepted"
      ) {
        return res.status(409).json({
          success: false,
          message:
            "This person has already accepted an invitation for this event",
        });
      }

      if (
        existing.status === "pending" &&
        existing.emailStatus !== "failed"
      ) {
        return res.status(409).json({
          success: false,
          message:
            "This person already has an active invitation for this event",
        });
      }

      // ======================================
      // GENERATE FRESH EXTERNAL TOKEN
      // ======================================

      let rawToken = null;

      if (!recipient) {
        rawToken =
          generateInvitationToken();

        existing.inviteTokenHash =
          hashInvitationToken(
            rawToken,
          );

        existing.inviteTokenExpiresAt =
          parsedExpiresAt;
      } else {
        existing.inviteTokenHash = null;
        existing.inviteTokenExpiresAt =
          null;
      }

      // ======================================
      // UPDATE INVITATION
      // ======================================

      existing.sender =
        req.user._id;

      existing.recipient =
        recipient?._id || null;

      existing.recipientEmail =
        finalEmail;

      existing.recipientName =
        getRecipientName(
          recipient,
          recipientName,
        );

      existing.recipientRole =
        "guest";

      existing.guestCategory =
        "guest";

      existing.status =
        "pending";

      existing.message =
        String(message || "")
          .trim()
          .slice(0, 1000);

      existing.expiresAt =
        parsedExpiresAt;

      existing.respondedAt = null;

      existing.emailStatus =
        "pending";

      existing.emailSentAt = null;

      existing.emailError = "";

      await existing.save();

      // ======================================
      // REGISTERED NOTIFICATION
      // ======================================

      if (recipient) {
        await createNotification({
          userId: recipient._id,
          type: "event",
          title:
            "New event invitation",
          message:
            `You have been invited to ${event.title}.`,
          data: {
            invitationId:
              existing._id,
            eventId:
              event._id,
          },
        });
      }

      // ======================================
      // EMAIL
      // ======================================

      try {
        // IMPORTANT:
        // Pass rawToken here.
        await sendInvitationNotificationEmail(
          existing,
          rawToken,
        );

        existing.emailStatus =
          "sent";

        existing.emailSentAt =
          new Date();

        existing.emailError = "";

        await existing.save();
      } catch (emailError) {
        console.error(
          "========================================",
        );

        console.error(
          "[INVITATION EMAIL ERROR]",
        );

        console.error(
          "Message:",
          emailError?.message,
        );

        console.error(
          "Code:",
          emailError?.code,
        );

        console.error(
          "Command:",
          emailError?.command,
        );

        console.error(
          "Response:",
          emailError?.response,
        );

        console.error(
          "Response Code:",
          emailError?.responseCode,
        );

        console.error(
          "Stack:",
          emailError?.stack,
        );

        console.error(
          "========================================",
        );

        // IMPORTANT:
        // This MUST be existing, NOT invitation.
        existing.emailStatus =
          "failed";

        existing.emailError =
          String(
            emailError?.message ||
              "Email delivery failed",
          ).slice(0, 500);

        await existing.save();

        return res.status(502).json({
          success: false,
          message:
            "Invitation was saved, but the email could not be delivered. Check SMTP settings.",
          data:
            publicInvitation(
              existing,
            ),
        });
      }

      // ======================================
      // AUDIT
      // ======================================

      await writeAuditLog({
        req,
        actor: req.user,
        action:
          "invitation.resent",
        entity: "Invitation",
        entityId:
          existing._id,
        metadata: {
          eventId:
            event._id,
          recipientId:
            recipient?._id || null,
          recipientEmail:
            finalEmail,
          recipientRole: "guest",
          guestCategory: "guest",
        },
      });

      const full =
        await populateInvitation(
          Invitation.findById(
            existing._id,
          ),
        );

      return res.status(200).json({
        success: true,
        message:
          `Invitation emailed successfully to ${finalEmail}`,
        data:
          publicInvitation(full),
      });
    }

    // ========================================
    // CREATE NEW INVITATION
    // ========================================

    let rawInviteToken = null;
    let inviteTokenHash = null;
    let inviteTokenExpiresAt = null;

    // External recipient:
    // generate RAW token first.
    if (!recipient) {
      rawInviteToken =
        generateInvitationToken();

      // Only the hash is stored.
      inviteTokenHash =
        hashInvitationToken(
          rawInviteToken,
        );

      inviteTokenExpiresAt =
        parsedExpiresAt;
    }

    const invitation =
      await Invitation.create({
        event: eventId,

        sender:
          req.user._id,

        recipient:
          recipient?._id || null,

        recipientEmail:
          finalEmail,

        recipientName:
          getRecipientName(
            recipient,
            recipientName,
          ),

        recipientRole:
          "guest",

        guestCategory:
          "guest",

        message:
          String(message || "")
            .trim()
            .slice(0, 1000),

        expiresAt:
          parsedExpiresAt,

        inviteTokenHash,

        inviteTokenExpiresAt,
      });

    // ========================================
    // REGISTERED USER NOTIFICATION
    // ========================================

    if (recipient) {
      await createNotification({
        userId: recipient._id,
        type: "event",
        title:
          "New event invitation",
        message:
          `You have been invited to ${event.title}.`,
        data: {
          invitationId:
            invitation._id,
          eventId:
            event._id,
        },
      });
    }

    // ========================================
    // EMAIL
    // ========================================

    try {
      // IMPORTANT:
      // rawInviteToken is passed directly.
      //
      // Do NOT try to recover it from MongoDB.
      await sendInvitationNotificationEmail(
        invitation,
        rawInviteToken,
      );

      invitation.emailStatus =
        "sent";

      invitation.emailSentAt =
        new Date();

      invitation.emailError = "";

      await invitation.save();
    } catch (emailError) {
      console.error(
        "========================================",
      );

      console.error(
        "[INVITATION EMAIL ERROR]",
      );

      console.error(
        "Message:",
        emailError?.message,
      );

      console.error(
        "Code:",
        emailError?.code,
      );

      console.error(
        "Command:",
        emailError?.command,
      );

      console.error(
        "Response:",
        emailError?.response,
      );

      console.error(
        "Response Code:",
        emailError?.responseCode,
      );

      console.error(
        "Stack:",
        emailError?.stack,
      );

      console.error(
        "========================================",
      );

      invitation.emailStatus =
        "failed";

      invitation.emailError =
        String(
          emailError?.message ||
            "Email delivery failed",
        ).slice(0, 500);

      await invitation.save();

      return res.status(502).json({
        success: false,
        message:
          "Invitation was saved, but the email could not be delivered. Check SMTP settings.",
        data:
          publicInvitation(
            invitation,
          ),
      });
    }

    // ========================================
    // AUDIT
    // ========================================

    await writeAuditLog({
      req,
      actor: req.user,
      action:
        "invitation.created",
      entity: "Invitation",
      entityId:
        invitation._id,
      metadata: {
        eventId:
          event._id,
        recipientId:
          recipient?._id || null,
        recipientEmail:
          finalEmail,
        recipientRole: "guest",
        guestCategory: "guest",
      },
    });

    const full =
      await populateInvitation(
        Invitation.findById(
          invitation._id,
        ),
      );

    return res.status(201).json({
      success: true,
      message:
        `Invitation sent to ${finalEmail}`,
      data:
        publicInvitation(full),
    });
  } catch (error) {
    // MongoDB duplicate-key race
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An invitation already exists for this recipient and event.",
      });
    }

    next(error);
  }
};

// ==========================================
// MY INVITATIONS
// ==========================================

export const getMyInvitations = async (
  req,
  res,
  next,
) => {
  try {
    const invitations =
      await populateInvitation(
        Invitation.find({
          recipient:
            req.user._id,
        })
          .sort({
            createdAt: -1,
          })
          .limit(100),
      );

    for (const invitation of invitations) {
      await expireIfNeeded(
        invitation,
      );
    }

    return res.json({
      success: true,
      data: invitations.map(
        publicInvitation,
      ),
    });
  } catch (error) {
    console.error(
      "[INVITATION MINE ERROR]",
      error,
    );

    next(error);
  }
};

// ==========================================
// SENT INVITATIONS
// ==========================================

export const getSentInvitations =
  async (
    req,
    res,
    next,
  ) => {
    try {
      const filter = isAdmin(req.user)
        ? {}
        : {
            sender:
              req.user._id,
          };

      const invitations =
        await populateInvitation(
          Invitation.find(filter)
            .sort({
              createdAt: -1,
            })
            .limit(200),
        );

      for (const invitation of invitations) {
        await expireIfNeeded(
          invitation,
        );
      }

      return res.json({
        success: true,
        data: invitations.map(
          publicInvitation,
        ),
      });
    } catch (error) {
      console.error(
        "[INVITATION SENT ERROR]",
        error,
      );

      next(error);
    }
  };

// ==========================================
// GET INVITATION BY ID
// ==========================================

export const getInvitationById =
  async (
    req,
    res,
    next,
  ) => {
    try {
      const invitation =
        await populateInvitation(
          Invitation.findById(
            req.params.id,
          ),
        );

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message:
            "Invitation not found",
        });
      }

      const isSender =
        invitation.sender?._id?.toString() ===
        req.user._id.toString();

      const isRecipient =
        invitation.recipient?._id?.toString() ===
        req.user._id.toString();

      if (
        !isAdmin(req.user) &&
        !isSender &&
        !isRecipient
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You cannot view this invitation",
        });
      }

      await expireIfNeeded(
        invitation,
      );

      return res.json({
        success: true,
        data:
          publicInvitation(
            invitation,
          ),
      });
    } catch (error) {
      next(error);
    }
  };

// ==========================================
// REGISTERED USER RESPONSE
// ==========================================

const respond = async (
  req,
  res,
  status,
) => {
  const invitation =
    await Invitation.findById(
      req.params.id,
    );

  if (!invitation) {
    return res.status(404).json({
      success: false,
      message:
        "Invitation not found",
    });
  }

  if (!invitation.recipient) {
    return res.status(400).json({
      success: false,
      message:
        "This is an external email invitation. Use the invitation link from your email.",
    });
  }

  if (
    invitation.recipient.toString() !==
    req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message:
        "This invitation is not assigned to you",
    });
  }

  await expireIfNeeded(
    invitation,
  );

  if (
    invitation.status !== "pending"
  ) {
    return res.status(400).json({
      success: false,
      message:
        `Invitation is already ${invitation.status}`,
    });
  }

  invitation.status = status;

  invitation.respondedAt =
    new Date();

  await invitation.save();

  const event =
    await Event.findById(
      invitation.event,
    ).select("title");

  await createNotification({
    userId:
      invitation.sender,
    type: "event",
    title:
      `Invitation ${status}`,
    message:
      `${req.user.firstName || ""} ${
        req.user.lastName || ""
      } ${status} the invitation for ${
        event?.title ||
        "the event"
      }.`,
    data: {
      invitationId:
        invitation._id,
      eventId:
        invitation.event,
    },
  });

  await writeAuditLog({
    req,
    actor: req.user,
    action:
      `invitation.${status}`,
    entity: "Invitation",
    entityId:
      invitation._id,
    metadata: {
      eventId:
        invitation.event,
    },
  });

  const full =
    await populateInvitation(
      Invitation.findById(
        invitation._id,
      ),
    );

  return res.json({
    success: true,
    message:
      `Invitation ${status}`,
    data:
      publicInvitation(full),
  });
};

export const acceptInvitation = (
  req,
  res,
  next,
) => {
  respond(
    req,
    res,
    "accepted",
  ).catch(next);
};

export const declineInvitation = (
  req,
  res,
  next,
) => {
  respond(
    req,
    res,
    "declined",
  ).catch(next);
};

// ==========================================
// PUBLIC EXTERNAL INVITATION
// ==========================================

const findExternalInvitationByToken =
  async (token) => {
    if (
      !token ||
      typeof token !== "string"
    ) {
      return null;
    }

    const tokenHash =
      hashInvitationToken(token);

    return Invitation.findOne({
      inviteTokenHash: tokenHash,
      recipient: null,
    });
  };

export const getExternalInvitation =
  async (
    req,
    res,
    next,
  ) => {
    try {
      const invitation =
        await findExternalInvitationByToken(
          req.params.token,
        );

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message:
            "Invitation link is invalid or has expired",
        });
      }

      await expireIfNeeded(
        invitation,
      );

      if (
        invitation.status !==
        "pending"
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Invitation is already ${invitation.status}`,
        });
      }

      if (
        invitation.inviteTokenExpiresAt &&
        invitation.inviteTokenExpiresAt <=
          new Date()
      ) {
        invitation.status =
          "expired";

        await invitation.save();

        return res.status(410).json({
          success: false,
          message:
            "Invitation link has expired",
        });
      }

      const full =
        await populateInvitation(
          Invitation.findById(
            invitation._id,
          ),
        );

      return res.json({
        success: true,
        data:
          publicInvitation(full),
      });
    } catch (error) {
      next(error);
    }
  };

// ==========================================
// EXTERNAL ACCEPT / DECLINE
// ==========================================

export const respondToExternalInvitation =
  async (
    req,
    res,
    next,
  ) => {
    try {
      const { action } =
        req.body || {};

      if (
        !["accepted", "declined"].includes(
          action,
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Action must be accepted or declined",
        });
      }

      const invitation =
        await findExternalInvitationByToken(
          req.params.token,
        );

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message:
            "Invitation link is invalid or has expired",
        });
      }

      await expireIfNeeded(
        invitation,
      );

      if (
        invitation.status !==
        "pending"
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Invitation is already ${invitation.status}`,
        });
      }

      if (
        invitation.inviteTokenExpiresAt &&
        invitation.inviteTokenExpiresAt <=
          new Date()
      ) {
        invitation.status =
          "expired";

        await invitation.save();

        return res.status(410).json({
          success: false,
          message:
            "Invitation link has expired",
        });
      }

      invitation.status =
        action;

      invitation.respondedAt =
        new Date();

      // Invalidate external link after response.
      invitation.inviteTokenHash =
        null;

      invitation.inviteTokenExpiresAt =
        null;

      await invitation.save();

      const event =
        await Event.findById(
          invitation.event,
        ).select("title");

      await createNotification({
        userId:
          invitation.sender,
        type: "event",
        title:
          `Invitation ${action}`,
        message:
          `${
            invitation.recipientName ||
            invitation.recipientEmail
          } ${action} the invitation for ${
            event?.title ||
            "the event"
          }.`,
        data: {
          invitationId:
            invitation._id,
          eventId:
            invitation.event,
        },
      });

      const full =
        await populateInvitation(
          Invitation.findById(
            invitation._id,
          ),
        );

      return res.json({
        success: true,
        message:
          `Invitation ${action}`,
        data:
          publicInvitation(full),
      });
    } catch (error) {
      next(error);
    }
  };

// ==========================================
// CANCEL
// ==========================================

export const cancelInvitation =
  async (
    req,
    res,
    next,
  ) => {
    try {
      const invitation =
        await Invitation.findById(
          req.params.id,
        );

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message:
            "Invitation not found",
        });
      }

      if (
        !isAdmin(req.user) &&
        invitation.sender.toString() !==
          req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You cannot cancel this invitation",
        });
      }

      if (
        ![
          "pending",
          "expired",
        ].includes(
          invitation.status,
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Invitation is already ${invitation.status}`,
        });
      }

      invitation.status =
        "cancelled";

      invitation.respondedAt =
        new Date();

      // Invalidate external link.
      invitation.inviteTokenHash =
        null;

      invitation.inviteTokenExpiresAt =
        null;

      await invitation.save();

      if (invitation.recipient) {
        await createNotification({
          userId:
            invitation.recipient,
          type: "event",
          title:
            "Invitation cancelled",
          message:
            "An event invitation was cancelled by the organizer.",
          data: {
            invitationId:
              invitation._id,
            eventId:
              invitation.event,
          },
        });
      }

      await writeAuditLog({
        req,
        actor: req.user,
        action:
          "invitation.cancelled",
        entity: "Invitation",
        entityId:
          invitation._id,
        metadata: {
          eventId:
            invitation.event,
        },
      });

      const full =
        await populateInvitation(
          Invitation.findById(
            invitation._id,
          ),
        );

      return res.json({
        success: true,
        message:
          "Invitation cancelled",
        data:
          publicInvitation(full),
      });
    } catch (error) {
      next(error);
    }
  };

// ==========================================
// RESEND
// ==========================================

export const resendInvitation =
  async (
    req,
    res,
    next,
  ) => {
    try {
      const invitation =
        await Invitation.findById(
          req.params.id,
        );

      if (!invitation) {
        return res.status(404).json({
          success: false,
          message:
            "Invitation not found",
        });
      }

      if (
        !isAdmin(req.user) &&
        invitation.sender.toString() !==
          req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You cannot resend this invitation",
        });
      }

      if (
        ![
          "declined",
          "cancelled",
          "expired",
        ].includes(
          invitation.status,
        ) &&
        !(
          invitation.status ===
            "pending" &&
          invitation.emailStatus ===
            "failed"
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Only declined, cancelled, expired, or failed-email invitations can be resent",
        });
      }

      const event =
        await Event.findById(
          invitation.event,
        );

      if (!event) {
        return res.status(404).json({
          success: false,
          message:
            "Event no longer exists",
        });
      }

      if (
        [
          "cancelled",
          "completed",
        ].includes(event.status)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invitations cannot be resent for this event",
        });
      }

      invitation.status =
        "pending";

      invitation.respondedAt =
        null;

      invitation.sender =
        req.user._id;

      invitation.emailStatus =
        "pending";

      invitation.emailSentAt = null;

      invitation.emailError = "";

      // ======================================
      // GENERATE FRESH EXTERNAL TOKEN
      // ======================================

      let rawToken = null;

      if (!invitation.recipient) {
        rawToken =
          generateInvitationToken();

        // Store only hash.
        invitation.inviteTokenHash =
          hashInvitationToken(
            rawToken,
          );

        // Preserve expiration only if
        // it is still valid.
        if (
          !invitation.expiresAt ||
          invitation.expiresAt <=
            new Date()
        ) {
          invitation.expiresAt =
            null;
        }

        invitation.inviteTokenExpiresAt =
          invitation.expiresAt;
      } else {
        // Registered invitation does not
        // need an external token.
        invitation.inviteTokenHash =
          null;

        invitation.inviteTokenExpiresAt =
          null;
      }

      await invitation.save();

      // ======================================
      // REGISTERED NOTIFICATION
      // ======================================

      if (invitation.recipient) {
        await createNotification({
          userId:
            invitation.recipient,
          type: "event",
          title:
            "Invitation resent",
          message:
            `You have a new invitation for ${
              event.title ||
              "an event"
            }.`,
          data: {
            invitationId:
              invitation._id,
            eventId:
              invitation.event,
          },
        });
      }

      // ======================================
      // EMAIL
      // ======================================

      try {
        // IMPORTANT:
        // Pass the freshly generated raw token.
        await sendInvitationNotificationEmail(
          invitation,
          rawToken,
        );

        invitation.emailStatus =
          "sent";

        invitation.emailSentAt =
          new Date();

        invitation.emailError = "";

        await invitation.save();
      } catch (emailError) {
        console.error(
          "========================================",
        );

        console.error(
          "[INVITATION RESEND EMAIL ERROR]",
        );

        console.error(
          "Message:",
          emailError?.message,
        );

        console.error(
          "Code:",
          emailError?.code,
        );

        console.error(
          "Command:",
          emailError?.command,
        );

        console.error(
          "Response:",
          emailError?.response,
        );

        console.error(
          "Response Code:",
          emailError?.responseCode,
        );

        console.error(
          "Stack:",
          emailError?.stack,
        );

        console.error(
          "========================================",
        );

        invitation.emailStatus =
          "failed";

        invitation.emailError =
          String(
            emailError?.message ||
              "Email delivery failed",
          ).slice(0, 500);

        await invitation.save();

        return res.status(502).json({
          success: false,
          message:
            "Email delivery failed again. Check SMTP settings.",
          data:
            publicInvitation(
              invitation,
            ),
        });
      }

      // ======================================
      // AUDIT
      // ======================================

      await writeAuditLog({
        req,
        actor: req.user,
        action:
          "invitation.resent",
        entity: "Invitation",
        entityId:
          invitation._id,
        metadata: {
          eventId:
            invitation.event,
          recipientId:
            invitation.recipient ||
            null,
          recipientEmail:
            invitation.recipientEmail,
        },
      });

      const full =
        await populateInvitation(
          Invitation.findById(
            invitation._id,
          ),
        );

      return res.json({
        success: true,
        message:
          `Invitation resent to ${invitation.recipientEmail}`,
        data:
          publicInvitation(full),
      });
    } catch (error) {
      next(error);
    }
  };