import express from "express";
import {
  getAllUsers,
  getUserById,
  updateUserRole,
} from "../controllers/admin.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import {
  validateObjectId,
  validateRoleChange,
} from "../middleware/validate.middleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("admin"));

router.get("/users", getAllUsers);
router.get("/users/:id", validateObjectId("id"), getUserById);
router.put(
  "/users/:id/role",
  validateObjectId("id"),
  validateRoleChange,
  updateUserRole,
);

export default router;
