import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler';
import { runCleanupTokensTest } from '../jobs/cleanupTokens';
import { runRecipesPipelineTest } from '../jobs/recipePipeline';
import { runUsersCleanupTest } from '../jobs/userCleanup';

const router = new Router();

router.post(
  '/run-jobs',
  asyncHandler(async (req, res) => {
    await runCleanupTokensTest();
    await runRecipesPipelineTest();
    await runUsersCleanupTest();
    res.json({ message: 'Jobs éxécutés. Vérifiez logs/cron.log' });
  })
);

export default router;
