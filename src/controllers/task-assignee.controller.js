
import {
   isUserExists,
   findAssigneesByTask,
   assignUserToTask,
   removeUserFromTask,
} from "../services/task-assignee.service.js";
import { isTaskAccessibleByUser } from "../services/task-access.service.js";

// GET /api/tasks/:taskId/assignees
export const getTaskAssignees = async (req, res) => {
   try {
      const { taskId } = req.params;
      const userId = req.user.id;

      if (!/^\d+$/.test(taskId)) {
         return res.status(400).json({
            message: "Task ID tidak valid.",
         });
      }

      const { role } = req.user;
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

      const assignees = await findAssigneesByTask(
         taskId,
         userId,
         role
      );

      return res.status(200).json({
         message: "Berhasil mengambil daftar assignees.",
         data: assignees,
      });
   } catch (error) {
      console.error("Get task assignees error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};

// POST /api/tasks/:taskId/assignees
export const assignUser = async (req, res) => {
   try {
      const { taskId } = req.params;
      const { user_id: assigneeId } = req.body;
      const ownerId = req.user.id;
      const ownerRole = req.user.role;

      if (!/^\d+$/.test(taskId)) {
         return res.status(400).json({
            message: "Task ID tidak valid.",
         });
      }

      if (
         assigneeId === undefined ||
         !/^\d+$/.test(String(assigneeId))
      ) {
         return res.status(400).json({
            message: "User ID yang akan ditugaskan tidak valid.",
         });
      }

      const isAccessible = await isTaskAccessibleByUser(
         taskId,
         ownerId,
         ownerRole
      );

      if (!isAccessible) {
         return res.status(404).json({
            message: "Task tidak ditemukan.",
         });
      }

      const userExists = await isUserExists(assigneeId);

      if (!userExists) {
         return res.status(404).json({
            message: "User yang akan ditugaskan tidak ditemukan.",
         });
      }

      const assignment = await assignUserToTask({
         taskId,
         ownerId,
         ownerRole,
         assigneeId,
      });

      if (!assignment) {
         return res.status(409).json({
            message: "User tersebut sudah ditugaskan pada task ini.",
         });
      }

      return res.status(201).json({
         message: "User berhasil ditugaskan.",
         data: assignment,
      });
   } catch (error) {
      console.error("Assign user error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};

// DELETE /api/tasks/:taskId/assignees/:userId
export const removeAssignee = async (req, res) => {
   try {
      const { taskId, userId: assigneeId } = req.params;
      const ownerId = req.user.id;
      const ownerRole = req.user.role;

      if (
         !/^\d+$/.test(taskId) ||
         !/^\d+$/.test(assigneeId)
      ) {
         return res.status(400).json({
            message: "Task ID atau User ID tidak valid.",
         });
      }

      const isAccessible = await isTaskAccessibleByUser(
         taskId,
         ownerId,
         ownerRole
      );

      if (!isAccessible) {
         return res.status(404).json({
            message: "Task tidak ditemukan.",
         });
      }

      const removedAssignment = await removeUserFromTask({
         taskId,
         ownerId,
         ownerRole,
         assigneeId,
      });

      if (!removedAssignment) {
         return res.status(404).json({
            message: "Assignee tidak ditemukan pada task ini.",
         });
      }

      return res.status(200).json({
         message: "Assignee berhasil dihapus dari task.",
         data: removedAssignment,
      });
   } catch (error) {
      console.error("Remove assignee error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};
