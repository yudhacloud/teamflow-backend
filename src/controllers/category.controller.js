import * as categoryService from "../services/category.service.js";

const validId = (id) => /^[1-9]\d*$/.test(String(id));

// GET ALL
export const getCategories = async (req, res) => {
   try {
      const categories = await categoryService.findAllCategories();

      res.status(200).json({
         success: true,
         message: "Categories retrieved successfully",
         data: categories,
      });
   } catch (error) {
      console.error("Get categories error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// GET BY ID
export const getCategoryById = async (req, res) => {
   try {
      const { id } = req.params;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid category ID",
         });
      }

      const category = await categoryService.findCategoryById(id);

      if (!category) {
         return res.status(404).json({
            success: false,
            message: "Category not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Category retrieved successfully",
         data: category,
      });
   } catch (error) {
      console.error("Get category error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// CREATE
export const createCategory = async (req, res) => {
   try {
      const { name } = req.body;

      if (
         typeof name !== "string" ||
         !name.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Category name is required",
         });
      }

      const category = await categoryService.createCategory(name.trim());

      res.status(201).json({
         success: true,
         message: "Category created successfully",
         data: category,
      });
   } catch (error) {
      console.error("Create category error:", error);

      if (error.code === "23505") {
         return res.status(409).json({
            success: false,
            message: "Category already exists",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// UPDATE
export const updateCategory = async (req, res) => {
   try {
      const { id } = req.params;
      const { name } = req.body;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid category ID",
         });
      }

      if (
         typeof name !== "string" ||
         !name.trim()
      ) {
         return res.status(400).json({
            success: false,
            message: "Category name is required",
         });
      }

      const category = await categoryService.updateCategory(
         id,
         name.trim()
      );

      if (!category) {
         return res.status(404).json({
            success: false,
            message: "Category not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Category updated successfully",
         data: category,
      });
   } catch (error) {
      console.error("Update category error:", error);

      if (error.code === "23505") {
         return res.status(409).json({
            success: false,
            message: "Category already exists",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// DELETE
export const deleteCategory = async (req, res) => {
   try {
      const { id } = req.params;

      if (!validId(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid category ID",
         });
      }

      const category = await categoryService.deleteCategory(id);

      if (!category) {
         return res.status(404).json({
            success: false,
            message: "Category not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "Category deleted successfully",
         data: category,
      });
   } catch (error) {
      console.error("Delete category error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};