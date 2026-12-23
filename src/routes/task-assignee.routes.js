
import express from "express";

import {
   getTaskAssignees,
   assignUser,
   removeAssignee,
} from "../controllers/task-assignee.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Semua endpoint assignees wajib memiliki JWT.
router.use(authenticate);

router.get(
   "/tasks/:taskId/assignees",
   getTaskAssignees
);

router.post(
   "/tasks/:taskId/assignees",
   assignUser
);

router.delete(
   "/tasks/:taskId/assignees/:userId",
   removeAssignee
);

export default router;
