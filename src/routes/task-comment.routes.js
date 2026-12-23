
import express from "express";

import {
   getTaskComments,
   createTaskCommentController,
   deleteTaskCommentController,
} from "../controllers/task-comment.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Semua endpoint komentar wajib memiliki JWT.
router.use(authenticate);

router.get(
   "/tasks/:taskId/comments",
   getTaskComments
);

router.post(
   "/tasks/:taskId/comments",
   createTaskCommentController
);

router.delete(
   "/comments/:id",
   deleteTaskCommentController
);

export default router;
