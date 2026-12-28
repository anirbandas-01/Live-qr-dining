import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { requireRole } from '../../middleware/requireRole.js';
import { getTables, postTables } from './tables.controller.js';


const router = Router();

router.use(authenticate);

router.get('/', requireRole('OWNER', 'WAITER', 'CASHIER'), getTables);
router.post('/', requireRole('OWNER'), postTables);


export default router;