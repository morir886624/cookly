import { Router } from 'express';
import usersRouter from './users.routes.js';
import adminRouter from './admin.routes.js';
import recipesRouter from './recipes.routes.js';
import authRouter from './auth.routes.js';
import reviewsRouter from './reviews.routes.js';

const router = Router();

router.use('/admin', adminRouter);
router.use('/users', usersRouter);
router.use('/recipes', recipesRouter);
router.use('/auth', authRouter);
router.use('/reviews', reviewsRouter);

import { sendResetPasswordEmail } from '../services/mail.service.js';

// Test email endpoint (remove later)
router.post('/test-email', async (req, res) => {
  try {
    await sendResetPasswordEmail('test@example.com', 'test-token-12345');
    res.status(200).json({ message: 'Email sent to mailpit' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/health', (req, res) => res.json({ status: 'ok' }));

export default router;
