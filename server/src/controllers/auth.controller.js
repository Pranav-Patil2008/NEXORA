import User from "../models/User.js";
import SystemSettings from "../models/SystemSettings.js";

import {
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.utils.js";

import { sendPasswordResetEmail } from "../utils/email.utils.js";

import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import { writeAuditLog } from "../utils/audit.utils.js";
import sharp from "sharp";
import fs from "fs";
import path from "path";
const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.COOKIE_SAME_SITE ||
    (process.env.NODE_ENV === "production" ? "none" : "lax"),
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth",
});

const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, refreshCookieOptions());
};

const clearRefreshCookie = (res) => {
  res.clearCookie("refreshToken", refreshCookieOptions());
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, college } = req.body;

    const systemSettings = await SystemSettings.findOne({}).lean();
    if (systemSettings?.enableRegistration === false) {
      return res.status(403).json({ success: false, message: "Registration is currently disabled by the administrator." });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Create new user
    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      college,
      role: "participant",
    });

    await writeAuditLog({
      req,
      actor: user,
      action: "USER_REGISTERED",
      entity: "User",
      entityId: user._id,
      metadata: { role: user.role },
    });

    // Generate tokens
    await writeAuditLog({
      req,
      actor: user,
      action: "USER_LOGIN",
      entity: "User",
      entityId: user._id,
    });

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        college: user.college,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {

  try {
    const { firstName, lastName, college, interests, profile } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (college) user.college = college;
    const parsedProfile = typeof profile === "string" ? (() => { try { return JSON.parse(profile); } catch { return {}; } })() : profile;
    if (parsedProfile && typeof parsedProfile === "object") {
      const allowed = ["bio", "phone", "website", "linkedin", "github", "skills"];
      for (const key of allowed) {
        if (parsedProfile[key] !== undefined) {
          user.profile[key] = key === "skills"
            ? (Array.isArray(parsedProfile[key]) ? parsedProfile[key].map(String).map(v => v.trim()).filter(Boolean).slice(0, 30) : [])
            : String(parsedProfile[key]).trim();
        }
      }
    }

    if (interests) {
      if (Array.isArray(interests)) {
        user.interests = interests;
      } else if (typeof interests === "string") {
        user.interests = interests
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    }
if (req.body.removePhoto === "true") {
  if (user.photo) {
    const oldPhotoPath = path.join(
      process.cwd(),
      user.photo.replace(/^\/+/, "")
    );

    if (fs.existsSync(oldPhotoPath)) {
      fs.unlinkSync(oldPhotoPath);
    }
  }

  user.photo = null;
}

    // Save uploaded profile photo
  if (req.file) {
  // Delete old photo
  if (user.photo) {
    const oldPhotoPath = path.join(
      process.cwd(),
      user.photo.replace(/^\/+/, "")
    );

    if (fs.existsSync(oldPhotoPath)) {
      fs.unlinkSync(oldPhotoPath);
    }
  }

  const uploadDir = path.join(
    process.cwd(),
    "uploads",
    "profiles"
  );

  const optimizedFileName = `profile-${user._id}-${Date.now()}.webp`;

  const optimizedPath = path.join(
    uploadDir,
    optimizedFileName
  );

  await sharp(req.file.path)
    .resize(400, 400, {
      fit: "cover",
    })
    .webp({
      quality: 80,
    })
    .toFile(optimizedPath);

  // Remove original uploaded file
  if (fs.existsSync(req.file.path)) {
    fs.unlinkSync(req.file.path);
  }

  user.photo = `/uploads/profiles/${optimizedFileName}`;
}
    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        college: user.college,
        role: user.role,
        interests: user.interests,
        photo: user.photo,
        profile: user.profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find user and explicitly include password
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        college: user.college,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        college: user.college,
        role: user.role,
        interests: user.interests,
        photo: user.photo,
        profile: user.profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Refresh access token
 * @route   POST /api/auth/refresh-token
 * @access  Public
 */
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    try {
      const decoded = verifyRefreshToken(token);

      const user = await User.findById(decoded.id);

      if (!user || decoded.tokenVersion !== (user.tokenVersion || 0)) {
        return res.status(401).json({
          success: false,
          message: "Invalid refresh token",
        });
      }

      const newToken = generateToken(user);
      const newRefreshToken = generateRefreshToken(user);
      setRefreshCookie(res, newRefreshToken);

      res.status(200).json({
        success: true,
        token: newToken,
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
    await writeAuditLog({
      req,
      action: "USER_LOGOUT",
      entity: "User",
      entityId: req.user._id,
    });
    clearRefreshCookie(res);
    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Forgot password
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address",
      });
    }

    const user = await User.findOne({ email });

    // Don't reveal whether email exists
    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If your email is registered, you will receive a password reset link",
      });
    }

    const resetToken = user.generateResetToken();

    await user.save({
      validateBeforeSave: false,
    });

    const frontendResetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password/${resetToken}`;

    try {
      await sendPasswordResetEmail({
        email: user.email,
        subject: "NEXORA Password Reset",
        message:
          "You requested a password reset. Please click the button below to reset your password. If you didn't request this, please ignore this email.",
        resetUrl: frontendResetUrl,
      });

      res.status(200).json({
        success: true,
        message: "Password reset email sent",
      });
    } catch (error) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({
        validateBeforeSave: false,
      });

      return res.status(500).json({
        success: false,
        message: "Failed to send password reset email",
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password
 * @route   POST /api/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Please provide a new password",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token",
      });
    }

    user.password = password;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    await writeAuditLog({
      req,
      actor: user,
      action: "PASSWORD_RESET",
      entity: "User",
      entityId: user._id,
    });

    const newToken = generateToken(user);
    const refreshToken = generateRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.status(200).json({
      success: true,
      message: "Password reset successful",
      token: newToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Google OAuth login/signup
 * @route   POST /api/auth/google
 * @access  Public
 */
export const googleAuth = async (req, res, next) => {
  try {
    const { idToken, college } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Google ID token is required",
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID?.trim()) {
      return res.status(503).json({
        success: false,
        code: "GOOGLE_AUTH_NOT_CONFIGURED",
        message: "Google authentication is not configured on this server.",
      });
    }

    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload) {
      return res.status(401).json({
        success: false,
        message: "Invalid Google token",
      });
    }

    const { email, given_name, family_name, picture } = payload;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Google account must have an email",
      });
    }

    let user = await User.findOne({ email });

    if (!user) {
      const systemSettings = await SystemSettings.findOne({}).lean();
      if (systemSettings?.enableRegistration === false) {
        return res.status(403).json({
          success: false,
          code: "REGISTRATION_DISABLED",
          message: "Registration is currently disabled by the administrator.",
        });
      }

      if (!college) {
        return res.status(200).json({
          success: false,
          message: "College is required",
          needCollege: true,
          googleProfile: {
            email,
            firstName: given_name,
            lastName: family_name,
            photo: picture,
          },
        });
      }

      const randomPassword = crypto.randomBytes(16).toString("hex") + "Aa1!";

      user = await User.create({
        firstName: given_name || "Google",
        lastName: family_name || "User",
        email,
        password: randomPassword,
        college,
      });
    } else if (!user.college && college) {
      user.college = college;
      await user.save();
    }

    const token = generateToken(user);
    const refreshToken = generateRefreshToken(user);
    setRefreshCookie(res, refreshToken);

    res.status(200).json({
      success: true,
      message: "Google login successful",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        college: user.college,
        role: user.role,
        photo: picture,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};
