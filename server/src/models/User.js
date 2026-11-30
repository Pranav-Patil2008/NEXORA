import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [
        true,
        "First name is required",
      ],
      trim: true,
      minlength: 2,
    },

    lastName: {
      type: String,
      required: [
        true,
        "Last name is required",
      ],
      trim: true,
      minlength: 2,
    },

    email: {
      type: String,
      required: [
        true,
        "Email is required",
      ],
      unique: true,
      trim: true,
      lowercase: true,

      match: [
        EMAIL_REGEX,
        "Please use a valid email address",
      ],
    },

    password: {
      type: String,
      required: [
        true,
        "Password is required",
      ],
      minlength: 8,
      select: false,
    },

    photo: {
      type: String,
      default: "",
    },

    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      default: null,
      index: true,
    },

    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      default: null,
      index: true,
    },

    college: {
      type: String,
      required: [
        true,
        "College name is required",
      ],
      trim: true,
    },

  role: {
  type: String,
  enum: ["participant", "organizer", "admin"],
  default: "participant",
},

    interests: {
      type: [String],
      default: [],

      set: (arr) =>
        Array.isArray(arr)
          ? [
              ...new Set(
                arr
                  .map((tag) =>
                    String(tag)
                      .trim()
                      .toLowerCase(),
                  )
                  .filter(Boolean),
              ),
            ].slice(0, 25)
          : [],
    },

    profile: {
      bio: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500,
      },

      phone: {
        type: String,
        default: "",
        trim: true,
        maxlength: 20,
      },

      website: {
        type: String,
        default: "",
        trim: true,
        maxlength: 200,
      },

      linkedin: {
        type: String,
        default: "",
        trim: true,
        maxlength: 200,
      },

      github: {
        type: String,
        default: "",
        trim: true,
        maxlength: 200,
      },

      skills: {
        type: [String],
        default: [],
      },
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    resetPasswordToken: {
      type: String,
      select: false,
    },

    resetPasswordExpire: {
      type: Date,
      select: false,
    },
  },

  {
    timestamps: true,
  },
);

// ==========================================
// HASH PASSWORD
// ==========================================

userSchema.pre(
  "save",
  async function () {
    if (!this.isModified("password")) {
      return;
    }

    const salt =
      await bcrypt.genSalt(10);

    this.password =
      await bcrypt.hash(
        this.password,
        salt,
      );
  },
);

// ==========================================
// COMPARE PASSWORD
// ==========================================

userSchema.methods.comparePassword =
  async function (
    candidatePassword,
  ) {
    return bcrypt.compare(
      candidatePassword,
      this.password,
    );
  };

// ==========================================
// GENERATE RESET TOKEN
// ==========================================

userSchema.methods.generateResetToken =
  function () {
    const resetToken =
      crypto
        .randomBytes(32)
        .toString("hex");

    this.resetPasswordToken =
      crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    this.resetPasswordExpire =
      Date.now() +
      30 * 60 * 1000;

    return resetToken;
  };

// ==========================================
// VALIDATE RESET TOKEN
// ==========================================

userSchema.methods.validateResetToken =
  function (token) {
    const hashedToken =
      crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    return (
      this.resetPasswordToken ===
        hashedToken &&
      this.resetPasswordExpire >
        Date.now()
    );
  };

const User =
  mongoose.model(
    "User",
    userSchema,
  );

export default User;