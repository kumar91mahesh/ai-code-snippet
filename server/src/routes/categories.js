import { Router } from 'express';
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import protect from '../middleware/auth.js';

const router = Router();

// All category routes require auth.
router.use(protect);

router.route('/').post(createCategory).get(getCategories);
router.route('/:id').put(updateCategory).delete(deleteCategory);

export default router;
