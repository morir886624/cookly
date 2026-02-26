import { Router } from 'express';
import { authenticate, requireAdmin, requireModerator } from '../middleware/authenticate.js';
import {
  getReportByIdHandler,
  getReportsHandler,
  resolveReportHandler,
  validateReportHandler,
} from '../controllers/reports.controller.js';
import asyncHandler from '../middleware/asyncHandler.js';

const router = Router();

router.get('/', authenticate, requireModerator, asyncHandler(getReportsHandler));
router.get('/:id', authenticate, requireModerator, asyncHandler(getReportByIdHandler));
router.patch('/:id/validate', authenticate, requireModerator, asyncHandler(validateReportHandler));
router.patch('/:id/resolve', authenticate, requireAdmin, asyncHandler(resolveReportHandler));

export default router;
