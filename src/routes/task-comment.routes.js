
import express from "express";

import {
   getTaskComments,
   createTaskCommentController,
   deleteTaskCommentController,
} from "../controllers/task-comment.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get(
   "/tasks/:taskId/comments",
   authenticate,
   getTaskComments
);

router.post(
   "/tasks/:taskId/comments",
   authenticate,
   createTaskCommentController
);

router.delete(
   "/comments/:id",
   authenticate,
   deleteTaskCommentController
);

export default router;
