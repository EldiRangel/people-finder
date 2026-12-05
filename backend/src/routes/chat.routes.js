import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';
import { listChats, listMessages, markRead } from '../controllers/chat.controller.js';
import { sendImageMessage } from '../controllers/message.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', listChats);
router.get('/:chatId/messages', listMessages);
router.post('/:chatId/messages', upload.single('image'), sendImageMessage);
router.post('/:chatId/read', markRead);

export default router;