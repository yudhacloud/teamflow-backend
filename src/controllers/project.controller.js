import {
   findAllProjects,
   findProjectById,
   findProjectMembers,
   createProject,
   updateProject,
   deleteProject,
} from "../services/project.service.js";

// ========================================
// GET ALL PROJECTS
// ========================================
export const getProjects = async (req, res) => {
   try {
      const userId = req.user.id;
      const { role } = req.user;

      const projects = await findAllProjects(userId, role);

      return res.status(200).json({
         message: "Projects retrieved successfully.",
         data: projects,
      });
   } catch (error) {
      console.error("Get projects error:", error);

      return res.status(500).json({
         message: "Failed to retrieve projects.",
      });
   }
};

// ========================================
// GET PROJECT BY ID
// ========================================
export const getProjectById = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user.id;
      const { role } = req.user;

      if (!/^\d+$/.test(id)) {
         return res.status(400).json({
            message: "Invalid project ID.",
         });
      }

      const project = await findProjectById(id, userId, role);

      if (!project) {
         return res.status(404).json({
            message: "Project not found.",
         });
      }

      return res.status(200).json({
         message: "Project retrieved successfully.",
         data: project,
      });
   } catch (error) {
      console.error("Get project error:", error);

      return res.status(500).json({
         message: "Failed to retrieve project.",
      });
   }
};

export const getProjectMembers = async (req, res) => {
   try {
      const { id } = req.params;
      const { id: userId, role } = req.user;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            message: "Invalid project ID.",
         });
      }

      const project = await findProjectById(id, userId, role);

      if (!project) {
         return res.status(404).json({
            message: "Project not found.",
         });
      }

      const members = await findProjectMembers(id, userId, role);

      return res.status(200).json({
         message: "Project members retrieved successfully.",
         data: members,
      });
   } catch (error) {
      console.error("Get project members error:", error);

      return res.status(500).json({
         message: "Failed to retrieve project members.",
      });
   }
};

// ========================================
// CREATE PROJECT
// ========================================
export const createProjectController = async (req, res) => {
   try {
      const { name, description } = req.body;

      // Ambil user ID dari JWT
      const userId = req.user.id;

      if (!name || typeof name !== "string" || !name.trim()) {
         return res.status(400).json({
            message: "Project name is required.",
         });
      }

      if (
         description !== undefined &&
         description !== null &&
         typeof description !== "string"
      ) {
         return res.status(400).json({
            message: "Description must be a string.",
         });
      }

      const project = await createProject({
         userId,
         name: name.trim(),
         description: description?.trim() || null,
      });

      return res.status(201).json({
         message: "Project created successfully.",
         data: project,
      });
   } catch (error) {
      console.error("Create project error:", error);

      return res.status(500).json({
         message: "Failed to create project.",
      });
   }
};

// ========================================
// UPDATE PROJECT
// ========================================
export const updateProjectController = async (req, res) => {
   try {
      const { id } = req.params;
      const { name, description } = req.body;

      const userId = req.user.id;

      if (!/^\d+$/.test(id)) {
         return res.status(400).json({
            message: "Invalid project ID.",
         });
      }

      if (!name || typeof name !== "string" || !name.trim()) {
         return res.status(400).json({
            message: "Project name is required.",
         });
      }

      if (
         description !== undefined &&
         description !== null &&
         typeof description !== "string"
      ) {
         return res.status(400).json({
            message: "Description must be a string.",
         });
      }

      const project = await updateProject({
         id,
         userId,
         role: req.user.role,
         name: name.trim(),
         description: description?.trim() || null,
      });

      if (!project) {
         return res.status(404).json({
            message: "Project not found.",
         });
      }

      return res.status(200).json({
         message: "Project updated successfully.",
         data: project,
      });
   } catch (error) {
      console.error("Update project error:", error);

      return res.status(500).json({
         message: "Failed to update project.",
      });
   }
};

// ========================================
// DELETE PROJECT
// ========================================
export const deleteProjectController = async (req, res) => {
   try {
      const { id } = req.params;
      const userId = req.user.id;
      const { role } = req.user;

      if (!/^\d+$/.test(id)) {
         return res.status(400).json({
            message: "Invalid project ID.",
         });
      }

      const deletedProject = await deleteProject(id, userId, role);

      if (!deletedProject) {
         return res.status(404).json({
            message: "Project not found.",
         });
      }

      return res.status(200).json({
         message: "Project deleted successfully.",
      });
   } catch (error) {
      console.error("Delete project error:", error);

      return res.status(500).json({
         message: "Failed to delete project.",
      });
   }
};