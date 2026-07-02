/**
 * Global error handling middleware.
 * Must be the LAST middleware registered in app.js (Express identifies it
 * by the four-parameter signature: err, req, res, next).
 *
 * Handles:
 *  - Custom ApiError instances (intentional, operational errors)
 *  - Mongoose ValidationError
 *  - Mongoose duplicate key error (code 11000)
 *  - Mongoose CastError (invalid ObjectId)
 *  - JWT errors (forwarded from the auth middleware)
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorDetails = null;

  // Mongoose model-level validation failed
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errorDetails = {
      fields: Object.values(err.errors).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    };
  }

  // Attempted to insert a duplicate value on a unique-indexed field
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    const capitalized = field.charAt(0).toUpperCase() + field.slice(1);
    message = `${capitalized} already exists`;
    errorDetails = { field, value: err.keyValue[field] };
  }

  // An ObjectId string was malformed (e.g. findById with a non-hex string)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    errorDetails = { path: err.path, value: err.value };
  }

  // JWT was tampered with or otherwise invalid
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  }

  // JWT was valid but has passed its expiry time
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired';
  }

  const payload = { success: false, message };
  if (errorDetails) payload.error = errorDetails;

  // Expose the stack trace only during local development
  if (process.env.NODE_ENV === 'development') {
    payload.stack = err.stack;
  }

  return res.status(statusCode).json(payload);
};

export default errorHandler;
