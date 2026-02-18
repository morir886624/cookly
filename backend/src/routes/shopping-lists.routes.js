import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import asyncHandler from '../middleware/asyncHandler.js';
import {
  createShoppingListHandler,
  deleteActiveShoppingListHandler,
  deleteShoppingListHandler,
  getActiveShoppingList,
  getShoppingListById,
  getUserShoppingLists,
  saveActiveShoppingListHandler,
} from '../controllers/shopping-lists.controller.js';

const router = new Router();

router.get('/', authenticate, asyncHandler(getUserShoppingLists));
router.post('/', authenticate, asyncHandler(createShoppingListHandler));
router.get('/active', authenticate, asyncHandler(getActiveShoppingList));
router.put('/active', authenticate, asyncHandler(saveActiveShoppingListHandler));
router.delete('/active', authenticate, asyncHandler(deleteActiveShoppingListHandler));
router.get('/:id', authenticate, asyncHandler(getShoppingListById));
router.delete('/:id', authenticate, asyncHandler(deleteShoppingListHandler));

export default router;
