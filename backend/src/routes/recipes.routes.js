import { Router } from 'express';
import validate from '../middleware/validate.js';
import { postRecipeSchema, postReviewSchema } from '../schemas/recipes.schema.js';
import {
  getRecipeById,
  getPublishedRecipes,
  getAllRecipes,
  postRecipeReport,
  getReviewsByRecipeId,
  updateRecipeStatusHandler,
  postReview,
  updateRecipeBadgeHandler,
  postRecipe,
  updateRecipeHandler,
  getRecipeByIdForEdit,
  uploadPhotoHandler,
  validateRefsHandler,
  softDeleteRecipeController,
} from '../controllers/recipes.controller.js';
import { authenticate, optionalAuthenticate, requireAdmin } from '../middleware/authenticate.js';
import { uploadRecipePhoto } from '../middleware/multer.js';
import asyncHandler from '../middleware/asyncHandler.js';
const router = Router();

router.get('/', asyncHandler(getPublishedRecipes));
router.get('/all', asyncHandler(getAllRecipes));
router.post(
  '/photo',
  authenticate,
  uploadRecipePhoto.single('photo'),
  asyncHandler(uploadPhotoHandler)
);
router.post('/validate-refs', authenticate, asyncHandler(validateRefsHandler));
router.get('/:id', optionalAuthenticate, asyncHandler(getRecipeById));
router.delete('/:id', authenticate, asyncHandler(softDeleteRecipeController));
router.get('/:id/edit', authenticate, asyncHandler(getRecipeByIdForEdit));
router.get('/:id/reviews', asyncHandler(getReviewsByRecipeId));
router.post('/:id/report', authenticate, asyncHandler(postRecipeReport));
router.post('/:id/reviews', authenticate, validate(postReviewSchema), asyncHandler(postReview));
router.patch('/:id/status', asyncHandler(updateRecipeStatusHandler));
router.patch('/:id/badge', authenticate, requireAdmin, asyncHandler(updateRecipeBadgeHandler));
router.post('/', authenticate, validate(postRecipeSchema), asyncHandler(postRecipe));
router.patch('/:id', authenticate, validate(postRecipeSchema), asyncHandler(updateRecipeHandler));

export default router;
