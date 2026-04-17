import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import ApiResponse  from "../utils/ApiResponse.js";
import Task         from "../models/Task.js";
import Project      from "../models/Project.js";

const requireProjectAccess = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isMember(userId)) throw new ApiError(403, "Access denied");
  return project;
};

// POST /api/v1/projects/:projectId/tasks
export const createTask = asyncHandler(async (req, res) => {
  await requireProjectAccess(req.params.projectId, req.user._id);

  const task = await Task.create({
    ...req.body,
    project:   req.params.projectId,
    createdBy: req.user._id,
  });
  res.status(201).json(new ApiResponse(201, task, "Task created"));
});

// GET /api/v1/projects/:projectId/tasks?status=todo&priority=high&assignee=<id>
export const getTasks = asyncHandler(async (req, res) => {
  await requireProjectAccess(req.params.projectId, req.user._id);

  const filter = { project: req.params.projectId };
  if (req.query.status)   filter.status   = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.assignee) filter.assignee = req.query.assignee;

  const tasks = await Task.find(filter)
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, tasks, "Tasks fetched"));
});

// GET /api/v1/projects/:projectId/tasks/:taskId
export const getTask = asyncHandler(async (req, res) => {
  await requireProjectAccess(req.params.projectId, req.user._id);

  const task = await Task.findOne({ _id: req.params.taskId, project: req.params.projectId })
    .populate("assignee", "name email")
    .populate("createdBy", "name email");

  if (!task) throw new ApiError(404, "Task not found");
  res.status(200).json(new ApiResponse(200, task, "Task fetched"));
});

// PATCH /api/v1/projects/:projectId/tasks/:taskId
export const updateTask = asyncHandler(async (req, res) => {
  await requireProjectAccess(req.params.projectId, req.user._id);

  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, project: req.params.projectId },
    { $set: req.body },
    { new: true, runValidators: true }
  ).populate("assignee", "name email");

  if (!task) throw new ApiError(404, "Task not found");
  res.status(200).json(new ApiResponse(200, task, "Task updated"));
});

// DELETE /api/v1/projects/:projectId/tasks/:taskId
export const deleteTask = asyncHandler(async (req, res) => {
  const project = await requireProjectAccess(req.params.projectId, req.user._id);
  const task    = await Task.findOne({ _id: req.params.taskId, project: req.params.projectId });

  if (!task) throw new ApiError(404, "Task not found");

  // Only task creator or project owner can delete — resource-based authorization
  const isCreator = task.createdBy.toString() === req.user._id.toString();
  if (!isCreator && !project.isOwner(req.user._id)) {
    throw new ApiError(403, "Not authorized to delete this task");
  }

  await task.deleteOne();
  res.status(200).json(new ApiResponse(200, {}, "Task deleted"));
});