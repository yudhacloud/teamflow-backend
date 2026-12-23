import express from "express";

import {
   getProjects,
   getProjectById,
   createProjectController,
   updateProjectController,
   deleteProjectController,
} from "../controllers/project.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Semua endpoint Projects wajib login
router.use(authenticate);

// GET semua project milik user
router.get("/", getProjects);

// GET detail project
router.get("/:id", getProjectById);

// CREATE project
router.post("/", createProjectController);

// UPDATE project
router.put("/:id", updateProjectController);

// DELETE project
router.delete("/:id", deleteProjectController);

export default router;