import express from "express";

import {
   getTaskComments,
   createTaskComment,
   deleteTaskComment,
} from "../controllers/task-comment.controller.js";

const router = express.Router();

router.get("/tasks/:taskId/comments", getTaskComments);

router.post("/tasks/:taskId/comments", createTaskComment);

router.delete("/comments/:id", deleteTaskComment);

export default router;