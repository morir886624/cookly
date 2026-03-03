import { Router } from 'express';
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
  uploadPhotoHandler,
  validateRefsHandler,
} from '../controllers/recipes.controller.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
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
router.get('/:id', asyncHandler(getRecipeById));
router.get('/:id/reviews', asyncHandler(getReviewsByRecipeId));
router.post('/:id/report', authenticate, asyncHandler(postRecipeReport));
router.post('/:id/reviews', authenticate, asyncHandler(postReview));
router.patch('/:id/status', asyncHandler(updateRecipeStatusHandler));
router.patch('/:id/badge', authenticate, requireAdmin, asyncHandler(updateRecipeBadgeHandler));
router.post('/', authenticate, asyncHandler(postRecipe));

export default router;
