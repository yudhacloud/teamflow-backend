import express from "express";

import {
   getTasks,
   getTaskById,
   createTaskController,
   updateTaskController,
   updateTaskStatusController,
   deleteTaskController,
} from "../controllers/task.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

// Semua endpoint Tasks wajib login
router.use(authenticate);

// GET semua task milik user
router.get("/", getTasks);

// GET detail task
router.get("/:id", getTaskById);

// CREATE task
router.post(
   "/",
   authorizeRoles("ADMIN", "PROJECT_OWNER"),
   createTaskController
);

// UPDATE task
router.put(
   "/:id",
   authorizeRoles("ADMIN", "PROJECT_OWNER"),
   updateTaskController
);

router.patch("/:id/status", updateTaskStatusController);

// DELETE task
router.delete(
   "/:id",
   authorizeRoles("ADMIN", "PROJECT_OWNER"),
   deleteTaskController
);

export default router;