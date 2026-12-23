import express from "express";

import {
   getTasks,
   getTaskById,
   createTaskController,
   updateTaskController,
   deleteTaskController,
} from "../controllers/task.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Semua endpoint Tasks wajib login
router.use(authenticate);

// GET semua task milik user
router.get("/", getTasks);

// GET detail task
router.get("/:id", getTaskById);

// CREATE task
router.post("/", createTaskController);

// UPDATE task
router.put("/:id", updateTaskController);

// DELETE task
router.delete("/:id", deleteTaskController);

export default router;