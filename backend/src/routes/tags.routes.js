import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import {
  deleteTagHandler,
  getTags,
  postTag,
  updateTagHandler,
} from '../controllers/tags.controller.js';

const router = Router();

router.get('/', asyncHandler(getTags));
router.post('/', authenticate, requireAdmin, asyncHandler(postTag));
router.patch('/:id', authenticate, requireAdmin, asyncHandler(updateTagHandler));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(deleteTagHandler));

export default router;
