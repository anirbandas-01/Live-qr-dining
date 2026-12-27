import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/requireRole.js';
import {
  getCategories,
  postCategory,
  patchCategory,
  removeCategory,
  getItems,
  postItem,
  patchItem,
} from './menu.controller.js';

const router = Router();

// Every /categories route needs: logged in + OWNER
router.use('/categories', authenticate, requireRole('OWNER'));
router.use('/menu-items', authenticate, requireRole('OWNER'));

router.get('/categories', getCategories);
router.post('/categories', postCategory);
router.patch('/categories/:id', patchCategory);
router.delete('/categories/:id', removeCategory);


router.get('/menu-items', getItems);
router.post('/menu-items', postItem);
router.patch('/menu-items/:id', patchItem);

export default router;