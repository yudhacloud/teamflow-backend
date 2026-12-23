import express from "express";

import {
   getTaskAssignees,
   assignUser,
   removeAssignee,
} from "../controllers/task-assignee.controller.js";

const router = express.Router();

router.get("/tasks/:taskId/assignees", getTaskAssignees);

router.post("/tasks/:taskId/assignees", assignUser);

router.delete(
   "/tasks/:taskId/assignees/:userId",
   removeAssignee
);

export default router;