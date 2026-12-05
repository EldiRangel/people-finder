import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { swipe } from '../controllers/swipe.controller.js';

const router = Router();
router.use(requireAuth);
router.post('/', swipe);

export default router;