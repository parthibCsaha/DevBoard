import express from "express";
import {
  createProject, getProjects, getProject,
  updateProject, deleteProject, addMember, removeMember,
} from "../controllers/project.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { createProjectSchema, addMemberSchema } from "../validators/project.validator.js";

const router = express.Router();
router.use(protect);

router.route("/")
  .get(getProjects)
  .post(validate(createProjectSchema), createProject);

router.route("/:id")
  .get(getProject)
  .patch(validate(createProjectSchema), updateProject)
  .delete(deleteProject);

router.post("/:id/members",  validate(addMemberSchema), addMember);
router.delete("/:id/members/:userId", removeMember);

export default router;