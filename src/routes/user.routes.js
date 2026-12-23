import express from "express";

import {
   getUsers,
   getUserById,
   createUser,
   updateUser,
   deleteUser,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";


const router = express.Router();
// Semua endpoint di bawah ini wajib login
router.use(authenticate);

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;