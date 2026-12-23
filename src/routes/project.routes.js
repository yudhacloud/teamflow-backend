import express from "express";

import {
   getProjects,
   getProjectById,
   getProjectMembers,
   createProjectController,
   updateProjectController,
   deleteProjectController,
} from "../controllers/project.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

// Semua endpoint Projects wajib login
router.use(authenticate);
router.use(authorizeRoles("ADMIN", "PROJECT_OWNER"));

// GET semua project milik user
router.get("/", getProjects);

router.get("/:id/members", getProjectMembers);

// GET detail project
router.get("/:id", getProjectById);

// CREATE project
router.post("/", createProjectController);

// UPDATE project
router.put("/:id", updateProjectController);

// DELETE project
router.delete("/:id", deleteProjectController);

export default router;