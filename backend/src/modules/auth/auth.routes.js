import { Router } from 'express';
import { login, me } from './auth.controller.js';
import { authenticate } from '../../middleware/authenticate.js';
import { loginLimiter } from '../../middleware/rateLimits.js';


const router = Router();

router.post('/login', loginLimiter, login);
router.get('/me', authenticate, me);




export default router;