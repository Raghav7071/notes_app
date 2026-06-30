/**
 * Custom error class for application-level errors.
 * Extends the built-in Error to carry an HTTP status code.
 * Using a custom class lets the global error handler distinguish
 * intentional errors (wrong password, not found) from unexpected crashes.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    // Capture a clean stack trace pointing to the throw site
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
