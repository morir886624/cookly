import { Router } from 'express';
import { postReviewReport } from '../controllers/reviews.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import asyncHandler from '../middleware/asyncHandler.js';

const router = Router();

/**
 * POST /reviews/:id/report
 * Report a review
 */
// TODO: add authenticate
router.post('/:id/report', authenticate, asyncHandler(postReviewReport));

export default router;
