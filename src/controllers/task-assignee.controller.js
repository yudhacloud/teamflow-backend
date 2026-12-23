import * as assigneeService from "../services/task-assignee.service.js";

const validId = (id) => /^[1-9]\d*$/.test(String(id));

// GET ASSIGNEES
export const getTaskAssignees = async (req, res) => {
   try {
      const { taskId } = req.params;

      if (!validId(taskId)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task ID",
         });
      }

      const assignees = await assigneeService.findAssigneesByTask(taskId);

      res.status(200).json({
         success: true,
         message: "Task assignees retrieved successfully",
         data: assignees,
      });
   } catch (error) {
      console.error("Get task assignees error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// ASSIGN USER
export const assignUser = async (req, res) => {
   try {
      const { taskId } = req.params;
      const { user_id } = req.body;

      if (!validId(taskId) || !validId(user_id)) {
         return res.status(400).json({
            success: false,
            message: "Valid task ID and user ID are required",
         });
      }

      const assignment = await assigneeService.assignUserToTask(
         taskId,
         user_id
      );

      res.status(201).json({
         success: true,
         message: "User assigned to task successfully",
         data: assignment,
      });
   } catch (error) {
      console.error("Assign user error:", error);

      if (error.code === "23503") {
         return res.status(404).json({
            success: false,
            message: "Task or user not found",
         });
      }

      if (error.code === "23505") {
         return res.status(409).json({
            success: false,
            message: "User is already assigned to this task",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// REMOVE USER
export const removeAssignee = async (req, res) => {
   try {
      const { taskId, userId } = req.params;

      if (!validId(taskId) || !validId(userId)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task ID or user ID",
         });
      }

      const assignment = await assigneeService.removeUserFromTask(
         taskId,
         userId
      );

      if (!assignment) {
         return res.status(404).json({
            success: false,
            message: "Task assignment not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "User removed from task successfully",
         data: assignment,
      });
   } catch (error) {
      console.error("Remove assignee error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};