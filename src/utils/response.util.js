/**
 * Sends a successful JSON response in a consistent shape:
 * { success: true, message, data? }
 */
export const sendSuccess = (res, statusCode, message, data = null) => {
  const payload = { success: true, message };
  if (data !== null && data !== undefined) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
};

/**
 * Sends an error JSON response in a consistent shape:
 * { success: false, message, error? }
 */
export const sendError = (res, statusCode, message, error = null) => {
  const payload = { success: false, message };
  if (error !== null && error !== undefined) {
    payload.error = error;
  }
  return res.status(statusCode).json(payload);
};
