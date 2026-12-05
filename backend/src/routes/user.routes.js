import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import {
  getMe,
  getMyStats,
  updateMe,
  removePhoto,
  deleteMe,
  getUserById,
  getDeck
} from '../controllers/user.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/me', getMe);
router.get('/me/stats', getMyStats);
router.put('/me', upload.single('photo'), updateMe);
router.delete('/me/photo', removePhoto);
router.delete('/me', deleteMe);
router.get('/deck', getDeck);
router.get('/:id', getUserById);

export default router;
