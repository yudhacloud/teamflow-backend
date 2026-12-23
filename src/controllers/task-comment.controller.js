
import {
   findCommentsByTask,
   createTaskComment,
   deleteTaskComment,
} from "../services/task-comment.service.js";
import { isTaskAccessibleByUser } from "../services/task-access.service.js";

// GET /api/tasks/:taskId/comments
export const getTaskComments = async (req, res) => {
   try {
      const { taskId } = req.params;
      const userId = req.user.id;
      const { role } = req.user;

      if (!/^\d+$/.test(taskId)) {
         return res.status(400).json({
            message: "Task ID tidak valid.",
         });
      }

      const isAccessible = await isTaskAccessibleByUser(
         taskId,
         userId,
         role
      );

      if (!isAccessible) {
         return res.status(404).json({
            message: "Task tidak ditemukan.",
         });
      }

      const comments = await findCommentsByTask(taskId, userId, role);

      return res.status(200).json({
         message: "Berhasil mengambil komentar.",
         data: comments,
      });
   } catch (error) {
      console.error("Get task comments error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};

// POST /api/tasks/:taskId/comments
export const createTaskCommentController = async (req, res) => {
   try {
      const { taskId } = req.params;
      const { comment } = req.body;
      const userId = req.user.id;
      const { role } = req.user;

      if (!/^\d+$/.test(taskId)) {
         return res.status(400).json({
            message: "Task ID tidak valid.",
         });
      }

      if (
         typeof comment !== "string" ||
         comment.trim().length === 0
      ) {
         return res.status(400).json({
            message: "Komentar wajib diisi.",
         });
      }

      const isAccessible = await isTaskAccessibleByUser(
         taskId,
         userId,
         role
      );

      if (!isAccessible) {
         return res.status(404).json({
            message: "Task tidak ditemukan.",
         });
      }

      const newComment = await createTaskComment({
         taskId,
         userId,
         role,
         comment: comment.trim(),
      });

      if (!newComment) {
         return res.status(404).json({
            message: "Task tidak ditemukan.",
         });
      }

      return res.status(201).json({
         message: "Komentar berhasil dibuat.",
         data: newComment,
      });
   } catch (error) {
      console.error("Create task comment error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};

// DELETE /api/comments/:id
export const deleteTaskCommentController = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user.id;
      const { role } = req.user;

      if (!/^\d+$/.test(id)) {
         return res.status(400).json({
            message: "Comment ID tidak valid.",
         });
      }

      const deletedComment = await deleteTaskComment(id, userId, role);

      if (!deletedComment) {
         return res.status(404).json({
            message: "Komentar tidak ditemukan atau tidak memiliki akses.",
         });
      }

      return res.status(200).json({
         message: "Komentar berhasil dihapus.",
         data: deletedComment,
      });
   } catch (error) {
      console.error("Delete task comment error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};
