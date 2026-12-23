import express from "express";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes from "./routes/task.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import taskAssigneeRoutes from "./routes/task-assignee.routes.js";
import taskCommentRoutes from "./routes/task-comment.routes.js";

const app = express();

// Middleware untuk membaca JSON
app.use(express.json());

// Health check
app.get("/", (req, res) => {
   res.status(200).json({
      message: "TeamFlow API is running.",
   });
});

// Authentication
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);

// Relasi task
app.use("/api", taskAssigneeRoutes);
app.use("/api", taskCommentRoutes);

export default app;