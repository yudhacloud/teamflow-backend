import express from "express";

import {
   getUsers,
   getProfile,
   updateProfile,
   getUserById,
   createUser,
   updateUser,
   updateUserRole,
   deleteUser,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();
router.use(authenticate);

router.get("/me", getProfile);
router.put("/me", updateProfile);

router.use(authorizeRoles("ADMIN"));

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/", createUser);
router.patch("/:id/role", updateUserRole);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;