import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { listMatches } from '../controllers/match.controller.js';

const router = Router();
router.use(requireAuth);
router.get('/', listMatches);

export default router;