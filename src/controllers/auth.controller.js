import User from '../models/user.model.js';
import { generateToken } from '../utils/jwt.util.js';
import { sendSuccess } from '../utils/response.util.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// Shapes the user object that is safe to return in responses (no password)
const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// POST /api/v1/auth/signup
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);

  return sendSuccess(res, 201, 'Account created successfully', {
    user: sanitizeUser(user),
    token,
  });
});

// POST /api/v1/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // password is select: false in the schema, so we must explicitly include it
  const user = await User.findOne({ email }).select('+password');

  // Evaluate both conditions before responding to prevent user enumeration
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id);

  return sendSuccess(res, 200, 'Login successful', {
    user: sanitizeUser(user),
    token,
  });
});

// GET /api/v1/auth/profile
export const getProfile = asyncHandler(async (req, res) => {
  // req.user is already populated by the protect middleware
  return sendSuccess(res, 200, 'Profile fetched successfully', {
    user: sanitizeUser(req.user),
  });
});

// PUT /api/v1/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name },
    { new: true, runValidators: true }
  );

  return sendSuccess(res, 200, 'Profile updated successfully', {
    user: sanitizeUser(user),
  });
});

// PUT /api/v1/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Re-fetch user with password since protect middleware strips it
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from the current password');
  }

  user.password = newPassword;
  await user.save(); // Pre-save hook in the model will hash the new password

  return sendSuccess(res, 200, 'Password changed successfully');
});
