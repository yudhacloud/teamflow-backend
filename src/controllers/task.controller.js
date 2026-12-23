import {
   findAllTasks,
   findTaskById,
   createTask,
   updateTask,
   updateTaskStatus,
   deleteTask,
} from "../services/task.service.js";

const allowedStatuses = [
   "TODO",
   "IN_PROGRESS",
   "DONE",
];

const allowedPriorities = [
   "LOW",
   "MEDIUM",
   "HIGH",
];

// Validasi ID numerik positif
const isValidId = (value) => {
   return /^\d+$/.test(String(value));
};

// ========================================
// GET ALL TASKS
// ========================================
export const getTasks = async (req, res) => {
   try {
      const userId = req.user.id;
      const { role } = req.user;

      const tasks = await findAllTasks(userId, role);

      return res.status(200).json({
         message: "Tasks retrieved successfully.",
         data: tasks,
      });
   } catch (error) {
      console.error("Get tasks error:", error);

      return res.status(500).json({
         message: "Failed to retrieve tasks.",
      });
   }
};

// ========================================
// GET TASK BY ID
// ========================================
export const getTaskById = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user.id;
      const { role } = req.user;

      if (!isValidId(id)) {
         return res.status(400).json({
            message: "Invalid task ID.",
         });
      }

      const task = await findTaskById(id, userId, role);

      if (!task) {
         return res.status(404).json({
            message: "Task not found.",
         });
      }

      return res.status(200).json({
         message: "Task retrieved successfully.",
         data: task,
      });
   } catch (error) {
      console.error("Get task error:", error);

      return res.status(500).json({
         message: "Failed to retrieve task.",
      });
   }
};

// ========================================
// CREATE TASK
// ========================================
export const createTaskController = async (req, res) => {
   try {
      const {
         project_id,
         category_id,
         title,
         description,
         status = "TODO",
         priority = "MEDIUM",
         due_date,
      } = req.body;

      const userId = req.user.id;
      const { role } = req.user;

      // Validasi project ID
      if (!isValidId(project_id)) {
         return res.status(400).json({
            message: "Valid project_id is required.",
         });
      }

      // Validasi category ID jika dikirim
      if (
         category_id !== undefined &&
         category_id !== null &&
         !isValidId(category_id)
      ) {
         return res.status(400).json({
            message: "Invalid category_id.",
         });
      }

      // Validasi title
      if (
         !title ||
         typeof title !== "string" ||
         !title.trim()
      ) {
         return res.status(400).json({
            message: "Task title is required.",
         });
      }

      // Validasi status
      if (!allowedStatuses.includes(status)) {
         return res.status(400).json({
            message: "Invalid task status.",
         });
      }

      // Validasi priority
      if (!allowedPriorities.includes(priority)) {
         return res.status(400).json({
            message: "Invalid task priority.",
         });
      }

      // Simpan task
      const task = await createTask({
         userId,
         projectId: project_id,
         categoryId: category_id ?? null,
         title: title.trim(),
         description:
            typeof description === "string"
               ? description.trim() || null
               : null,
         status,
         priority,
         dueDate: due_date || null,
         role,
      });

      if (!task) {
         return res.status(404).json({
            message: "Project not found.",
         });
      }

      return res.status(201).json({
         message: "Task created successfully.",
         data: task,
      });
   } catch (error) {
      console.error("Create task error:", error);

      return res.status(500).json({
         message: "Failed to create task.",
      });
   }
};

// ========================================
// UPDATE TASK
// ========================================
export const updateTaskController = async (req, res) => {
   try {
      const { id } = req.params;

      const {
         project_id,
         category_id,
         title,
         description,
         status,
         priority,
         due_date,
      } = req.body;

      const userId = req.user.id;

      // Validasi task ID
      if (!isValidId(id)) {
         return res.status(400).json({
            message: "Invalid task ID.",
         });
      }

      // Validasi project ID
      if (!isValidId(project_id)) {
         return res.status(400).json({
            message: "Valid project_id is required.",
         });
      }

      // Validasi category ID
      if (
         category_id !== undefined &&
         category_id !== null &&
         !isValidId(category_id)
      ) {
         return res.status(400).json({
            message: "Invalid category_id.",
         });
      }

      // Validasi title
      if (
         !title ||
         typeof title !== "string" ||
         !title.trim()
      ) {
         return res.status(400).json({
            message: "Task title is required.",
         });
      }

      // Validasi status
      if (!allowedStatuses.includes(status)) {
         return res.status(400).json({
            message: "Invalid task status.",
         });
      }

      // Validasi priority
      if (!allowedPriorities.includes(priority)) {
         return res.status(400).json({
            message: "Invalid task priority.",
         });
      }

      const task = await updateTask({
         id,
         userId,
         projectId: project_id,
         categoryId: category_id ?? null,
         title: title.trim(),
         description:
            typeof description === "string"
               ? description.trim() || null
               : null,
         status,
         priority,
         dueDate: due_date || null,
         role: req.user.role,
      });

      if (!task) {
         return res.status(404).json({
            message: "Task or destination project not found.",
         });
      }

      return res.status(200).json({
         message: "Task updated successfully.",
         data: task,
      });
   } catch (error) {
      console.error("Update task error:", error);

      return res.status(500).json({
         message: "Failed to update task.",
      });
   }
};

export const updateTaskStatusController = async (req, res) => {
   try {
      const { id } = req.params;
      const { status } = req.body;
      const { id: userId, role } = req.user;

      if (!isValidId(id)) {
         return res.status(400).json({
            message: "Invalid task ID.",
         });
      }

      if (!allowedStatuses.includes(status)) {
         return res.status(400).json({
            message: "Invalid task status.",
         });
      }

      const task = await updateTaskStatus({
         id,
         userId,
         role,
         status,
      });

      if (!task) {
         return res.status(404).json({
            message: "Task not found or not accessible.",
         });
      }

      return res.status(200).json({
         message: "Task status updated successfully.",
         data: task,
      });
   } catch (error) {
      console.error("Update task status error:", error);

      return res.status(500).json({
         message: "Failed to update task status.",
      });
   }
};

// ========================================
// DELETE TASK
// ========================================
export const deleteTaskController = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user.id;
      const { role } = req.user;

      if (!isValidId(id)) {
         return res.status(400).json({
            message: "Invalid task ID.",
         });
      }

      const deletedTask = await deleteTask(id, userId, role);

      if (!deletedTask) {
         return res.status(404).json({
            message: "Task not found.",
         });
      }

      return res.status(200).json({
         message: "Task deleted successfully.",
      });
   } catch (error) {
      console.error("Delete task error:", error);

      return res.status(500).json({
         message: "Failed to delete task.",
      });
   }
};