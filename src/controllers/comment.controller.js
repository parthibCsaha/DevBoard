import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import ApiResponse  from "../utils/ApiResponse.js";
import Comment      from "../models/Comment.js";
import Task         from "../models/Task.js";
import Project      from "../models/Project.js";

const requireProjectAccess = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isMember(userId)) throw new ApiError(403, "Access denied");
  return project;
};

// POST /api/v1/projects/:projectId/tasks/:taskId/comments
export const addComment = asyncHandler(async (req, res) => {
  await requireProjectAccess(req.params.projectId, req.user._id);

  const task = await Task.findOne({ _id: req.params.taskId, project: req.params.projectId });
  if (!task) throw new ApiError(404, "Task not found");

  const comment = await Comment.create({
    content: req.body.content,
    task:    req.params.taskId,
    author:  req.user._id,
  });

  await comment.populate("author", "name email");
  res.status(201).json(new ApiResponse(201, comment, "Comment added"));
});

// GET /api/v1/projects/:projectId/tasks/:taskId/comments
export const getComments = asyncHandler(async (req, res) => {
  await requireProjectAccess(req.params.projectId, req.user._id);

  const comments = await Comment.find({ task: req.params.taskId })
    .populate("author", "name email")
    .sort({ createdAt: 1 }); // chronological — oldest first

  res.status(200).json(new ApiResponse(200, comments, "Comments fetched"));
});

// DELETE /api/v1/projects/:projectId/tasks/:taskId/comments/:commentId
export const deleteComment = asyncHandler(async (req, res) => {
  const project = await requireProjectAccess(req.params.projectId, req.user._id);
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, "Comment not found");

  const isAuthor = comment.author.toString() === req.user._id.toString();
  if (!isAuthor && !project.isOwner(req.user._id)) {
    throw new ApiError(403, "Not authorized to delete this comment");
  }

  await comment.deleteOne();
  res.status(200).json(new ApiResponse(200, {}, "Comment deleted"));
});