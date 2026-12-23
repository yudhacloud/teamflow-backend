import * as taskService from "../services/task.service.js";

const validId = (id) => /^[1-9]\d*$/.test(String(id));

const validStatuses = ["TODO", "IN_PROGRESS", "DONE"];
const validPriorities = ["LOW", "MEDIUM", "HIGH"];

// GET ALL TASKS
export const getTasks = async (req, res) => {
   try {
      const tasks = await taskService.findAllTasks();

      res.status(200).json({
         success: true,
         message: "Tasks retrieved successfully",
         data: tasks,
      });
   } catch (error) {
      console.error("Get tasks error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// GET TASK BY ID
export const getTaskById = async (req, res) => {
   try {
      const { id } = req.params;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task ID",
         });
      }

      const task = await taskService.findTaskById(id);

      if (!task) {
         return res.status(404).json({
            success: false,
            message: "Task not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Task retrieved successfully",
         data: task,
      });
   } catch (error) {
      console.error("Get task error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// CREATE TASK
export const createTask = async (req, res) => {
   try {
      const {
         project_id,
         category_id = null,
         title,
         description = null,
         status = "TODO",
         priority = "MEDIUM",
         due_date = null,
      } = req.body;

      if (!validId(project_id)) {
         return res.status(400).json({
            success: false,
            message: "Valid project ID is required",
         });
      }

      if (
         category_id !== null &&
         !validId(category_id)
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid category ID",
         });
      }

      if (
         typeof title !== "string" ||
         !title.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Task title is required",
         });
      }

      if (
         description !== null &&
         typeof description !== "string"
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid description",
         });
      }

      if (!validStatuses.includes(status)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task status",
         });
      }

      if (!validPriorities.includes(priority)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task priority",
         });
      }

      if (
         due_date !== null &&
         (
            typeof due_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(due_date)
         )
      ) {
         return res.status(400).json({
            success: false,
            message: "Due date must use YYYY-MM-DD format",
         });
      }

      const task = await taskService.createTask({
         project_id,
         category_id,
         title: title.trim(),
         description,
         status,
         priority,
         due_date,
      });

      res.status(201).json({
         success: true,
         message: "Task created successfully",
         data: task,
      });
   } catch (error) {
      console.error("Create task error:", error);

      if (error.code === "23503") {
         return res.status(404).json({
            success: false,
            message: "Project or category not found",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
   try {
      const { id } = req.params;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task ID",
         });
      }

      const {
         project_id,
         category_id = null,
         title,
         description = null,
         status,
         priority,
         due_date = null,
      } = req.body;

      if (!validId(project_id)) {
         return res.status(400).json({
            success: false,
            message: "Valid project ID is required",
         });
      }

      if (
         category_id !== null &&
         !validId(category_id)
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid category ID",
         });
      }

      if (
         typeof title !== "string" ||
         !title.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Task title is required",
         });
      }

      if (
         description !== null &&
         typeof description !== "string"
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid description",
         });
      }

      if (!validStatuses.includes(status)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task status",
         });
      }

      if (!validPriorities.includes(priority)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task priority",
         });
      }

      if (
         due_date !== null &&
         (
            typeof due_date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(due_date)
         )
      ) {
         return res.status(400).json({
            success: false,
            message: "Due date must use YYYY-MM-DD format",
         });
      }

      const task = await taskService.updateTask(id, {
         project_id,
         category_id,
         title: title.trim(),
         description,
         status,
         priority,
         due_date,
      });

      if (!task) {
         return res.status(404).json({
            success: false,
            message: "Task not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Task updated successfully",
         data: task,
      });
   } catch (error) {
      console.error("Update task error:", error);

      if (error.code === "23503") {
         return res.status(404).json({
            success: false,
            message: "Project or category not found",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// DELETE TASK
export const deleteTask = async (req, res) => {
   try {
      const { id } = req.params;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid task ID",
         });
      }

      const task = await taskService.deleteTask(id);

      if (!task) {
         return res.status(404).json({
            success: false,
            message: "Task not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Task deleted successfully",
         data: task,
      });
   } catch (error) {
      console.error("Delete task error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};