import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes from "./routes/task.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import taskAssigneeRoutes from "./routes/task-assignee.routes.js";
import taskCommentRoutes from "./routes/task-comment.routes.js";
import notFound from "./middlewares/not-found.middleware.js";
import errorHandler from "./middlewares/error.middleware.js";
import { generalLimiter } from "./middlewares/rate-limit.middleware.js";
import openApiSpec from "./docs/openapi.js";

const app = express();
const defaultSecurityHeaders = helmet();
const swaggerSecurityHeaders = helmet({
   contentSecurityPolicy: {
      directives: {
         defaultSrc: ["'self'"],
         baseUri: ["'self'"],
         fontSrc: ["'self'", "https:", "data:"],
         formAction: ["'self'"],
         frameAncestors: ["'self'"],
         imgSrc: ["'self'", "data:"],
         objectSrc: ["'none'"],
         scriptSrc: ["'self'", "'unsafe-inline'"],
         scriptSrcAttr: ["'none'"],
         styleSrc: ["'self'", "'unsafe-inline'"],
         upgradeInsecureRequests: null,
      },
   },
});
const allowedOrigins = (
   process.env.CORS_ORIGINS ??
   process.env.CLIENT_URL ??
   "http://localhost:3000"
)
   .split(",")
   .map((origin) => origin.trim())
   .filter(Boolean);

app.use((req, res, next) => {
   const isSwaggerUiPath =
      req.path === "/api-docs" || req.path.startsWith("/api-docs/");
   const securityHeaders = isSwaggerUiPath
      ? swaggerSecurityHeaders
      : defaultSecurityHeaders;

   securityHeaders(req, res, next);
});

app.use(
   cors({
      origin: (origin, callback) => {
         callback(null, !origin || allowedOrigins.includes(origin));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
   })
);

app.use("/api", generalLimiter);

// Middleware untuk membaca JSON
app.use(express.json({ limit: "100kb" }));

app.use(
   "/api-docs",
   swaggerUi.serve,
   swaggerUi.setup(openApiSpec, {
      customSiteTitle: "TeamFlow API Documentation",
   })
);
app.get("/api-docs.json", (req, res) => {
   res.status(200).json(openApiSpec);
});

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

app.use(notFound);
app.use(errorHandler);

export default app;