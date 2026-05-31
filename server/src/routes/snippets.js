import { Router } from 'express';
import {
  createSnippet,
  getSnippets,
  getSnippet,
  updateSnippet,
  deleteSnippet,
  toggleFavorite,
  recordCopy,
} from '../controllers/snippetController.js';
import protect from '../middleware/auth.js';

const router = Router();

// All snippet routes require auth.
router.use(protect);

router.route('/').post(createSnippet).get(getSnippets);
router.route('/:id').get(getSnippet).put(updateSnippet).delete(deleteSnippet);
router.patch('/:id/favorite', toggleFavorite);
router.patch('/:id/copy', recordCopy);

export default router;
