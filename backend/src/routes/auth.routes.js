import { Router } from 'express';
import { register, login, refresh, logout } from '../controllers/auth.controller.js';
import { upload } from '../middlewares/upload.middleware.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/register', upload.single('photo'), register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', requireAuth, logout);

export default router;
