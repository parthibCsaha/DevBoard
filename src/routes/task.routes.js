import express from "express";
import { createTask, getTasks, getTask, updateTask, deleteTask } from "../controllers/task.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { createTaskSchema, updateTaskSchema } from "../validators/task.validator.js";

const router = express.Router({ mergeParams: true });

router.use(protect);

router.route("/")
  .get(getTasks)
  .post(validate(createTaskSchema), createTask);

router.route("/:taskId")
  .get(getTask)
  .patch(validate(updateTaskSchema), updateTask)
  .delete(deleteTask);

export default router;