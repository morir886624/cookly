import { Router } from 'express';
import usersRouter from './users.routes.js';
import adminRouter from './admin.routes.js';
import recipesRouter from './recipes.routes.js';
import authRouter from './auth.routes.js';
import reviewsRouter from './reviews.routes.js';
import tagsRouter from './tags.routes.js';
import ingredientsRouter from './ingredients.routes.js';
import shoppingListsRouter from './shopping-lists.routes.js';
import reportsRouter from './reports.routes.js';
import env from '../config/env.js';

const router = Router();

router.use('/admin', adminRouter);
router.use('/users', usersRouter);
router.use('/recipes', recipesRouter);
router.use('/auth', authRouter);
router.use('/reviews', reviewsRouter);
router.use('/tags', tagsRouter);
router.use('/ingredients', ingredientsRouter);
router.use('/shopping-lists', shoppingListsRouter);
router.use('/reports', reportsRouter);

// Dev
if (env.NODE_ENV !== 'production') {
  const { default: devRouter } = await import('./dev.routes.js');
  router.use('/dev', devRouter);
}

// import { sendResetPasswordEmail } from '../services/mail.service.js';

// // Test email endpoint (remove later)
// router.post('/test-email', async (req, res) => {
//   try {
//     await sendResetPasswordEmail('test@example.com', 'test-token-12345');
//     res.status(200).json({ message: 'Email sent to mailpit' });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

router.get('/health', (req, res) => res.json({ status: 'ok' }));

export default router;
