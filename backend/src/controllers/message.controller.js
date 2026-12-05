import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import { getChatForUser } from '../utils/chat.util.js';
import { saveUploadedImage, deleteUploadedImage } from '../utils/storage.util.js';
import { notFound, badRequest } from '../utils/http-error.js';

export async function sendImageMessage(req, res, next) {
  let image = null;

  try {
    const chat = await getChatForUser(req.params.chatId, req.userId);
    if (!chat) throw notFound('Chat no encontrado');
    if (!req.file) throw badRequest('Imagen requerida');

    image = await saveUploadedImage(req.file, 'people-finder/chats', req);

    const message = await Message.create({
      chatId: chat._id,
      senderId: req.userId,
      type: 'image',
      imageUrl: image.url,
      imagePublicId: image.publicId
    });

    await Chat.findByIdAndUpdate(chat._id, {
      lastMessage: {
        type: 'image',
        content: '',
        senderId: req.userId,
        createdAt: message.createdAt
      },
      updatedAt: new Date()
    });

    const io = req.app.get('io');
    io?.to(`chat:${chat._id}`).emit('message:new', message);
    for (const participant of chat.participants) {
      io?.to(`user:${participant}`).emit('chat:updated', { chatId: String(chat._id) });
    }

    res.status(201).json(message);
  } catch (err) {
    if (image) await deleteUploadedImage(image);
    next(err);
  }
}
