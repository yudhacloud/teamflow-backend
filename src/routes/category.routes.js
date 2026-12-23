import express from "express";

import {
   getCategories,
   getCategoryById,
   createCategory,
   updateCategory,
   deleteCategory,
} from "../controllers/category.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = express.Router();

// Semua endpoint membutuhkan login
router.use(authenticate);

// Semua user boleh membaca kategori
router.get("/", getCategories);
router.get("/:id", getCategoryById);

// Hanya ADMIN yang boleh mengelola kategori
router.post("/", authorizeRoles("ADMIN"), createCategory);
router.put("/:id", authorizeRoles("ADMIN"), updateCategory);
router.delete("/:id", authorizeRoles("ADMIN"), deleteCategory);

export default router;