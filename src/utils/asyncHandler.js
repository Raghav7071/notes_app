/**
 * Wraps an async route handler so any rejected promise is forwarded
 * to Express's next(err) — eliminating repetitive try/catch in every controller.
 *
 * Usage: router.get('/route', asyncHandler(async (req, res) => { ... }))
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
