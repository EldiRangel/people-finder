import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import { getChatForUser } from '../utils/chat.util.js';
import { notFound, badRequest } from '../utils/http-error.js';

export async function listChats(req, res, next) {
  try {
    // Solo las conversaciones que ya tienen al menos un mensaje.
    // Los matches nuevos viven en la pestaña Amigos hasta que alguien saluda.
    const chats = await Chat.find({
      participants: req.userId,
      'lastMessage.createdAt': { $exists: true, $ne: null }
    })
      .sort({ updatedAt: -1 })
      .populate('participants', 'name photos isOnline lastSeen');

    const result = await Promise.all(
      chats.map(async (chat) => {
        const unreadCount = await Message.countDocuments({
          chatId: chat._id,
          senderId: { $ne: req.userId },
          read: false
        });

        return { ...chat.toObject(), unreadCount };
      })
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function listMessages(req, res, next) {
  try {
    const chat = await getChatForUser(req.params.chatId, req.userId);
    if (!chat) throw notFound('Chat no encontrado');

    const { before } = req.query;
    const limit = Math.min(Number(req.query.limit) || 30, 100);

    const query = { chatId: chat._id };
    if (before && /^[a-f\d]{24}$/i.test(before)) {
      query._id = { $lt: before };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json(messages.reverse());
  } catch (err) {
    next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const chat = await getChatForUser(req.params.chatId, req.userId);
    if (!chat) throw notFound('Chat no encontrado');

    await Message.updateMany(
      { chatId: chat._id, senderId: { $ne: req.userId }, read: false },
      { read: true }
    );

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
