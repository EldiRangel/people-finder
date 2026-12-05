import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import { getChatForUser } from '../utils/chat.util.js';

const MAX_MESSAGE_LENGTH = 2000;

function notifyChatUpdated(io, chat) {
  for (const participant of chat.participants) {
    io.to(`user:${participant}`).emit('chat:updated', { chatId: String(chat._id) });
  }
}

export function registerChatHandlers(io, socket) {
  socket.on('chat:join', async ({ chatId } = {}) => {
    try {
      const chat = await getChatForUser(chatId, socket.userId);
      if (!chat) return socket.emit('chat:error', { message: 'Chat no encontrado' });
      socket.join(`chat:${chat._id}`);
    } catch {
      socket.emit('chat:error', { message: 'No se pudo abrir el chat' });
    }
  });

  socket.on('chat:leave', ({ chatId } = {}) => {
    if (chatId) socket.leave(`chat:${chatId}`);
  });

  socket.on('message:send', async ({ chatId, content } = {}, cb) => {
    try {
      const clean = (content || '').trim();
      if (!clean) return cb?.({ error: 'Mensaje vacío' });
      if (clean.length > MAX_MESSAGE_LENGTH) {
        return cb?.({ error: `Máximo ${MAX_MESSAGE_LENGTH} caracteres` });
      }

      const chat = await getChatForUser(chatId, socket.userId);
      if (!chat) return cb?.({ error: 'Chat no encontrado' });

      const message = await Message.create({
        chatId: chat._id,
        senderId: socket.userId,
        type: 'text',
        content: clean
      });

      await Chat.findByIdAndUpdate(chat._id, {
        lastMessage: {
          content: clean,
          type: 'text',
          senderId: socket.userId,
          createdAt: message.createdAt
        },
        updatedAt: new Date()
      });

      io.to(`chat:${chat._id}`).emit('message:new', message);
      notifyChatUpdated(io, chat);
      cb?.({ ok: true, message });
    } catch (err) {
      cb?.({ error: 'No se pudo enviar el mensaje' });
    }
  });

  socket.on('typing:start', async ({ chatId } = {}) => {
    try {
      const chat = await getChatForUser(chatId, socket.userId);
      if (!chat) return;
      socket.to(`chat:${chat._id}`).emit('typing', {
        chatId: String(chat._id),
        userId: socket.userId,
        typing: true
      });
    } catch {
      // Si el chat ya no existe se ignora el evento.
    }
  });

  socket.on('typing:stop', async ({ chatId } = {}) => {
    try {
      const chat = await getChatForUser(chatId, socket.userId);
      if (!chat) return;
      socket.to(`chat:${chat._id}`).emit('typing', {
        chatId: String(chat._id),
        userId: socket.userId,
        typing: false
      });
    } catch {
      // Si el chat ya no existe se ignora el evento.
    }
  });

  socket.on('message:read', async ({ chatId } = {}) => {
    try {
      const chat = await getChatForUser(chatId, socket.userId);
      if (!chat) return;

      await Message.updateMany(
        { chatId: chat._id, senderId: { $ne: socket.userId }, read: false },
        { read: true }
      );

      socket.to(`chat:${chat._id}`).emit('message:read', {
        chatId: String(chat._id),
        by: socket.userId
      });
    } catch {
      // El historial se puede volver a marcar como leído desde HTTP.
    }
  });
}
