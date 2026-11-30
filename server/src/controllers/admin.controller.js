import User from "../models/User.js";
import { writeAuditLog } from "../utils/audit.utils.js";

const ALLOWED_ROLES = ["participant", "organizer", "admin"];

export const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      100,
    );
    const skip = (page - 1) * limit;

    const query = {};

    // Only allow the 3 valid roles
    if (req.query.role && ALLOWED_ROLES.includes(req.query.role)) {
      query.role = req.query.role;
    }

    if (req.query.search?.trim()) {
      const search = req.query.search.trim().slice(0, 100);

      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select(
          "-password -resetPasswordToken -resetPasswordExpire -tokenVersion",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select(
        "-password -resetPasswordToken -resetPasswordExpire -tokenVersion",
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const { id } = req.params;

    // Only 3 roles are allowed
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid role. Allowed roles are admin, organizer, and participant.",
      });
    }

    // Prevent admin from removing their own admin role
    if (id === req.user._id.toString() && role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "You cannot remove your own admin role.",
      });
    }

    // Find current user
    const existingUser = await User.findById(id).select(
      "firstName lastName email role tokenVersion",
    );

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const previousRole = existingUser.role;

    // Update role and invalidate existing tokens
    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        $set: {
          role,
        },
        $inc: {
          tokenVersion: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("firstName lastName email role tokenVersion");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found after update",
      });
    }

    // Audit log
    await writeAuditLog({
      req,
      action: "USER_ROLE_CHANGED",
      entity: "User",
      entityId: updatedUser._id,
      metadata: {
        previousRole,
        newRole: updatedUser.role,
      },
    });

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: {
        id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error("UPDATE USER ROLE ERROR:", error);
    next(error);
  }
};