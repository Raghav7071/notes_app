import jwt from 'jsonwebtoken';

/**
 * Signs a JWT containing the user's MongoDB _id.
 * Expiry is read from env so it can be adjusted without code changes.
 */
export const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/**
 * Verifies a JWT and returns the decoded payload.
 * Throws JsonWebTokenError or TokenExpiredError on failure —
 * both are caught and handled by the auth middleware.
 */
export const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET);
