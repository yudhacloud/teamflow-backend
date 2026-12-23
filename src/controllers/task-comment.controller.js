import * as commentService from "../services/task-comment.service.js";

const validId = (id) => /^[1-9]\d*$/.test(String(id));

// GET COMMENTS
export const getTaskComments = async (req, res) => {
   try {
      const { taskId } = req.params;

      if (!validId(taskId)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task ID",
         });
      }

      const comments = await commentService.findCommentsByTask(taskId);

      res.status(200).json({
         success: true,
         message: "Comments retrieved successfully",
         data: comments,
      });
   } catch (error) {
      console.error("Get comments error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// CREATE COMMENT
export const createTaskComment = async (req, res) => {
   try {
      const { taskId } = req.params;
      const { user_id, comment } = req.body;

      if (!validId(taskId) || !validId(user_id)) {
         return res.status(400).json({
            success: false,
            message: "Valid task ID and user ID are required",
         });
      }

      if (
         typeof comment !== "string" ||
         !comment.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Comment cannot be empty",
         });
      }

      const newComment = await commentService.createComment({
         task_id: taskId,
         user_id,
         comment: comment.trim(),
      });

      res.status(201).json({
         success: true,
         message: "Comment created successfully",
         data: newComment,
      });
   } catch (error) {
      console.error("Create comment error:", error);

      if (error.code === "23503") {
         return res.status(404).json({
            success: false,
            message: "Task or user not found",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// DELETE COMMENT
export const deleteTaskComment = async (req, res) => {
   try {
      const { id } = req.params;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid comment ID",
         });
      }

      const comment = await commentService.deleteComment(id);

      if (!comment) {
         return res.status(404).json({
            success: false,
            message: "Comment not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Comment deleted successfully",
         data: comment,
      });
   } catch (error) {
      console.error("Delete comment error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};