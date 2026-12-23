
import express from "express";

import {
   getTaskAssignees,
   assignUser,
   removeAssignee,
} from "../controllers/task-assignee.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

router.get(
   "/tasks/:taskId/assignees",
   authenticate,
   getTaskAssignees
);

router.post(
   "/tasks/:taskId/assignees",
   authenticate,
   authorizeRoles("ADMIN", "PROJECT_OWNER"),
   assignUser
);

router.delete(
   "/tasks/:taskId/assignees/:userId",
   authenticate,
   authorizeRoles("ADMIN", "PROJECT_OWNER"),
   removeAssignee
);

export default router;
