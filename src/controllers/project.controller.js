import asyncHandler from "../utils/asyncHandler.js";
import ApiError     from "../utils/ApiError.js";
import ApiResponse  from "../utils/ApiResponse.js";
import Project      from "../models/Project.js";
import User         from "../models/User.js";

// POST /api/v1/projects
export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    name:        req.body.name,
    description: req.body.description,
    createdBy:   req.user._id,
    members:     [{ user: req.user._id, role: "owner" }], // creator is always owner
  });
  res.status(201).json(new ApiResponse(201, project, "Project created"));
});

// GET /api/v1/projects
export const getProjects = asyncHandler(async (req, res) => {
    
  const projects = await Project.find({ "members.user": req.user._id })
    .populate("createdBy", "name email")
    .populate("members.user", "name email");

  res.status(200).json(new ApiResponse(200, projects, "Projects fetched"));
});

// GET /api/v1/projects/:id
export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate("createdBy", "name email")
    .populate("members.user", "name email");

  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isMember(req.user._id)) throw new ApiError(403, "Access denied");

  res.status(200).json(new ApiResponse(200, project, "Project fetched"));
});

// PATCH /api/v1/projects/:id
export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isOwner(req.user._id)) throw new ApiError(403, "Only owners can update");

  const updated = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: { name: req.body.name, description: req.body.description } },
    { new: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, updated, "Project updated"));
});

// DELETE /api/v1/projects/:id
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isOwner(req.user._id)) throw new ApiError(403, "Only owners can delete");

  await project.deleteOne();
  res.status(200).json(new ApiResponse(200, {}, "Project deleted"));
});

// POST /api/v1/projects/:id/members
export const addMember = asyncHandler(async (req, res) => {
  const { userId, role = "member" } = req.body;

  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isOwner(req.user._id)) throw new ApiError(403, "Only owners can add members");

  if (!(await User.findById(userId))) throw new ApiError(404, "User not found");
  if (project.isMember(userId)) throw new ApiError(409, "User is already a member");

  project.members.push({ user: userId, role });
  await project.save();

  res.status(200).json(new ApiResponse(200, project, "Member added"));
});

// DELETE /api/v1/projects/:id/members/:userId
export const removeMember = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  if (!project.isOwner(req.user._id)) throw new ApiError(403, "Only owners can remove members");
  if (req.params.userId === req.user._id.toString()) {
    throw new ApiError(400, "Owner cannot remove themselves");
  }

  project.members = project.members.filter(
    (m) => m.user.toString() !== req.params.userId
  );
  await project.save();

  res.status(200).json(new ApiResponse(200, project, "Member removed"));
});