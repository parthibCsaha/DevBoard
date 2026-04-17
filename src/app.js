import express      from "express";
import cors         from "cors";
import helmet       from "helmet";
import morgan       from "morgan";
import { globalLimiter } from "./middleware/rateLimiter.js";
import errorHandler from "./middleware/errorHandler.js";

import authRoutes    from "./routes/auth.routes.js";
import userRoutes    from "./routes/user.routes.js";
import projectRoutes from "./routes/project.routes.js";
import taskRoutes    from "./routes/task.routes.js";
import commentRoutes from "./routes/comment.routes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*", methods: ["GET", "POST", "PATCH", "DELETE"] }));
app.use(globalLimiter);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/health", (req, res) =>
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() })
);

app.use("/api/v1/auth",    authRoutes);
app.use("/api/v1/users",   userRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use("/api/v1/projects/:projectId/tasks", taskRoutes);
app.use("/api/v1/projects/:projectId/tasks/:taskId/comments", commentRoutes);


app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

app.use(errorHandler);

export default app;