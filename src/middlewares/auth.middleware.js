import { verifyToken } from '../utils/jwt.util.js';
import User from '../models/user.model.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * Protects routes by verifying the JWT sent in the Authorization header.
 * Expects: Authorization: Bearer <token>
 * On success, attaches the authenticated user object to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Access denied. No token provided.');
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    // Differentiate between an expired token and a tampered/invalid one
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Session expired. Please login again.');
    }
    throw new ApiError(401, 'Invalid token. Please login again.');
  }

  const user = await User.findById(decoded.userId);
  if (!user) {
    // Token is valid but the account was deleted after it was issued
    throw new ApiError(401, 'The account belonging to this token no longer exists.');
  }

  req.user = user;
  next();
});

export { protect };
