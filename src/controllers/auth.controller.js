import jwt        from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError   from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import User       from "../models/User.js";

const generateTokens = async (userId) => {
  const user         = await User.findById(userId);
  const accessToken  = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false }); 
  return { accessToken, refreshToken };
};

// POST /api/v1/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.findOne({ email })) {
    throw new ApiError(409, "Email already registered");
  }

  const user = await User.create({ name, email, password });
  // password hashed by pre-save hook, not here

  const { accessToken, refreshToken } = await generateTokens(user._id);
  const created = await User.findById(user._id); // fetch without password/refreshToken

  res.status(201).json(
    new ApiResponse(201, { user: created, accessToken, refreshToken }, "Registered successfully")
  );
});

// POST /api/v1/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { accessToken, refreshToken } = await generateTokens(user._id);
  const loggedIn = await User.findById(user._id);

  res.status(200).json(
    new ApiResponse(200, { user: loggedIn, accessToken, refreshToken }, "Login successful")
  );
});

// POST /api/v1/auth/refresh
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incoming = req.body.refreshToken;
  if (!incoming) throw new ApiError(401, "Refresh token required");

  let decoded;
  try {
    decoded = jwt.verify(incoming, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decoded._id).select("+refreshToken");
  // Refresh token rotation check — invalidates stolen tokens
  if (!user || user.refreshToken !== incoming) {
    throw new ApiError(401, "Refresh token mismatch — please log in again");
  }

  const { accessToken, refreshToken } = await generateTokens(user._id);
  res.status(200).json(new ApiResponse(200, { accessToken, refreshToken }, "Tokens refreshed"));
});

// POST /api/v1/auth/logout
export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: "" } });
  res.status(200).json(new ApiResponse(200, {}, "Logged out"));
});