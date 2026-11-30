import mongoose from "mongoose";

const invitationSchema = new mongoose.Schema(
  {
    // ==========================================
    // EVENT
    // ==========================================

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },

    // ==========================================
    // SENDER
    // ==========================================

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ==========================================
    // REGISTERED RECIPIENT
    // ==========================================

    /*
     * Optional.
     *
     * Registered Nexora user:
     * recipient = User._id
     *
     * External guest:
     * recipient = null
     */
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // ==========================================
    // EMAIL RECIPIENT
    // ==========================================

    recipientEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    // ==========================================
    // RECIPIENT NAME
    // ==========================================

    recipientName: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    // ==========================================
    // INVITATION ROLE
    // ==========================================

    recipientRole: {
      type: String,
      enum: ["judge", "guest"],
      required: true,
      index: true,
    },

    // ==========================================
    // GUEST CATEGORY
    // ==========================================

    guestCategory: {
      type: String,
      enum: ["judge", "chef", "guest"],
      default: "guest",
      index: true,
    },

    // ==========================================
    // STATUS
    // ==========================================

    status: {
      type: String,
      enum: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
        "expired",
      ],
      default: "pending",
      index: true,
    },

    // ==========================================
    // MESSAGE
    // ==========================================

    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    // ==========================================
    // EXPIRATION
    // ==========================================

    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },

    // ==========================================
    // RESPONSE
    // ==========================================

    respondedAt: {
      type: Date,
      default: null,
    },

    // ==========================================
    // EMAIL DELIVERY
    // ==========================================

    emailStatus: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
      index: true,
    },

    emailSentAt: {
      type: Date,
      default: null,
    },

    emailError: {
      type: String,
      maxlength: 500,
      default: "",
    },

    // ==========================================
    // EXTERNAL INVITATION TOKEN
    // ==========================================

    /*
     * NEVER store the raw token.
     *
     * Email contains:
     *   raw token
     *
     * Database contains:
     *   SHA-256(token)
     *
     * This prevents someone with database access
     * from directly using invitation links.
     */
    inviteTokenHash: {
      type: String,
      select: false,
      default: null,
    },

    inviteTokenExpiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// ==========================================
// REGISTERED USER UNIQUENESS
// ==========================================
//
// IMPORTANT:
//
// Do NOT use:
//
// { event: 1, recipient: 1 }, { unique: true, sparse: true }
//
// because MongoDB sparse indexes can still index
// documents where recipient exists with null.
//
// Instead, only index documents where recipient
// is actually an ObjectId.
//
// ==========================================

invitationSchema.index(
  {
    event: 1,
    recipient: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      recipient: {
        $type: "objectId",
      },
    },
    name: "unique_registered_invitation_per_event",
  },
);

// ==========================================
// EXTERNAL EMAIL UNIQUENESS
// ==========================================
//
// One external email per event.
//
// ==========================================

invitationSchema.index(
  {
    event: 1,
    recipientEmail: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      recipient: null,
      recipientEmail: {
        $type: "string",
      },
    },
    name: "unique_external_email_invitation_per_event",
  },
);

// ==========================================
// QUERY INDEXES
// ==========================================

invitationSchema.index({
  recipient: 1,
  status: 1,
  createdAt: -1,
});

invitationSchema.index({
  recipientEmail: 1,
  status: 1,
  createdAt: -1,
});

invitationSchema.index({
  sender: 1,
  createdAt: -1,
});

invitationSchema.index({
  inviteTokenHash: 1,
});

export default mongoose.model(
  "Invitation",
  invitationSchema,
);