import express from "express";
import cors from "cors";
import pool from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes from "./routes/task.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import taskAssigneeRoutes from "./routes/task-assignee.routes.js";
import taskCommentRoutes from "./routes/task-comment.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
   res.json({
      success: true,
      message: "Welcome to TeamFlow API",
   });
});

app.get("/api/health", async (req, res) => {
   try {
      const result = await pool.query(`
            SELECT
                current_database() AS database,
                current_user AS user
        `);

      res.status(200).json({
         success: true,
         message: "Database connected",
         data: result.rows[0],
      });
   } catch (error) {
      console.error(error);

      res.status(500).json({
         success: false,
         message: "Database connection failed",
      });
   }
});


app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api", taskAssigneeRoutes);
app.use("/api", taskCommentRoutes);

export default app;