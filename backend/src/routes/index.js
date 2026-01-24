import { Router } from 'express';
import usersRouter from './users.js';
import adminRouter from './admin.js';
import recipesRouter from './recipes.js';

const router = Router();

router.use('/admin', adminRouter);
router.use('/users', usersRouter);
router.use('/recipes', recipesRouter);

router.get('/health', (req, res) => res.json({ status: 'ok' }));

export default router;
