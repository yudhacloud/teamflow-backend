import * as projectService from "../services/project.service.js";

// GET ALL PROJECTS
export const getProjects = async (req, res) => {
   try {
      const projects = await projectService.findAllProjects();

      res.status(200).json({
         success: true,
         message: "Projects retrieved successfully",
         data: projects,
      });
   } catch (error) {
      console.error("Get projects error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// GET PROJECT BY ID
export const getProjectById = async (req, res) => {
   try {
      const { id } = req.params;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid project ID",
         });
      }

      const project = await projectService.findProjectById(id);

      if (!project) {
         return res.status(404).json({
            success: false,
            message: "Project not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Project retrieved successfully",
         data: project,
      });
   } catch (error) {
      console.error("Get project error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// CREATE PROJECT
export const createProject = async (req, res) => {
   try {
      const { user_id, name, description } = req.body;

      if (!user_id || !name) {
         return res.status(400).json({
            success: false,
            message: "User ID and project name are required",
         });
      }

      if (
         typeof user_id !== "string" &&
         typeof user_id !== "number"
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid user ID",
         });
      }

      if (!/^[1-9]\d*$/.test(String(user_id))) {
         return res.status(400).json({
            success: false,
            message: "Invalid user ID",
         });
      }

      if (
         typeof name !== "string" ||
         !name.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Project name is required",
         });
      }

      if (
         description !== undefined &&
         description !== null &&
         typeof description !== "string"
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid project description",
         });
      }

      const project = await projectService.createProject({
         user_id,
         name: name.trim(),
         description: description?.trim() || null,
      });

      res.status(201).json({
         success: true,
         message: "Project created successfully",
         data: project,
      });
   } catch (error) {
      console.error("Create project error:", error);

      if (error.code === "23503") {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
   try {
      const { id } = req.params;
      const { name, description } = req.body;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid project ID",
         });
      }

      if (
         typeof name !== "string" ||
         !name.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Project name is required",
         });
      }

      if (
         description !== undefined &&
         description !== null &&
         typeof description !== "string"
      ) {
         return res.status(400).json({
            success: false,
            message: "Invalid project description",
         });
      }

      const project = await projectService.updateProject(id, {
         name: name.trim(),
         description: description?.trim() || null,
      });

      if (!project) {
         return res.status(404).json({
            success: false,
            message: "Project not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Project updated successfully",
         data: project,
      });
   } catch (error) {
      console.error("Update project error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// DELETE PROJECT
export const deleteProject = async (req, res) => {
   try {
      const { id } = req.params;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid project ID",
         });
      }

      const project = await projectService.deleteProject(id);

      if (!project) {
         return res.status(404).json({
            success: false,
            message: "Project not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Project deleted successfully",
         data: project,
      });
   } catch (error) {
      console.error("Delete project error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};