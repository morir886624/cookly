/**
 * Higher-order function that wraps async route handlers
 * Catches Promise rejections and passes them to Express error handler
 *
 * Usage:
 *   router.get('/:id', asyncHandler(getRecipeById));
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
