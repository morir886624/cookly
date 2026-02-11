import { Router } from 'express';
import {
  getReviewById,
  postReviewReport,
  patchReview,
  deleteReviewController,
} from '../controllers/reviews.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import asyncHandler from '../middleware/asyncHandler.js';

const router = Router();

/**
 * GET /reviews/:id
 * Get review details
 *
 * Response:
 * 200: {
 *   id: number,
 *   recipeId: number,
 *   userId: number,
 *   qualityRating: number | null,
 *   perceivedDifficulty: number | null,
 *   comment: string | null,
 *   author: {
 *     id: number,
 *     pseudonyme: string
 *   },
 *   recipe: {
 *     id: number,
 *     title: string
 *   } | null,
 *   createdAt: date,
 *   updatedAt: date
 * }
 * 404: Review not found
 *
 * @route GET /api/reviews/:id
 * @access Public
 */
router.get('/:id', asyncHandler(getReviewById));

/**
 * POST /reviews/:id/report
 * Report a review
 *
 * Request body:
 * - reason: string
 * - details?: string
 * - authorId: number
 *
 * Response:
 * 201: { reportId: string, message: string }
 * 400: Validation error
 * 401: Unauthorized
 * 404: Review not found
 * 409: Duplicate report or self-reporting
 *
 * @route POST /api/reviews/:id/report
 * @access Private (authenticated users)
 */
router.post('/:id/report', authenticate, asyncHandler(postReviewReport));

/**
 * PATCH /reviews/:id
 * Update a review (partial update)
 *
 * Request body:
 * - qualityRating?: number (1-5)
 * - perceivedDifficulty?: number (1-3)
 * - comment?: string
 *
 * Response:
 * 200: { message: string }
 * 400: Validation error
 * 401: Unauthorized
 * 403: Forbidden (not review owner)
 * 404: Review not found
 *
 * @route PATCH /api/reviews/:id
 * @access Private (review owner only)
 */
router.patch('/:id', authenticate, asyncHandler(patchReview));

/**
 * DELETE /reviews/:id
 * Delete a review
 *
 * Response:
 * 204: No content
 * 401: Unauthorized
 * 403: Forbidden (not owner or admin)
 * 404: Review not found
 *
 * @route DELETE /api/reviews/:id
 * @access Private (review owner or admin)
 */
router.delete('/:id', authenticate, asyncHandler(deleteReviewController));

export default router;
