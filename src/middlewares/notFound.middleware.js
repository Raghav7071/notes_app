/**
 * Catches requests to routes that do not exist.
 * Mounted after all route definitions so only unmatched requests reach it.
 */
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export default notFound;
