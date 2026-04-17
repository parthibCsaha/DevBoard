import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse  from "../utils/ApiResponse.js";
import User         from "../models/User.js";

// GET /api/v1/users/me
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user, "Profile fetched"));
});

// PATCH /api/v1/users/me
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar } = req.body;

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { name, avatar } },  
    { new: true, runValidators: true } 
  );

  res.status(200).json(new ApiResponse(200, updated, "Profile updated"));
});