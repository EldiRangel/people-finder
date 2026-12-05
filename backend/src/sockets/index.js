import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.js';
import { CLIENT_ORIGIN } from '../config/env.js';
import { registerChatHandlers } from './chat.handler.js';
import User from '../models/User.js';

// Varias pestañas o dispositivos pueden compartir la misma cuenta.
const connectionsByUser = new Map();

function corsOrigin() {
  if (CLIENT_ORIGIN === '*') return true;
  return CLIENT_ORIGIN.split(',').map((origin) => origin.trim());
}

export function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: corsOrigin(), credentials: true }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const payload = verifyAccessToken(token);
      socket.userId = payload.id;
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    socket.join(`user:${socket.userId}`);

    const count = connectionsByUser.get(socket.userId) || 0;
    connectionsByUser.set(socket.userId, count + 1);

    if (count === 0) {
      await User.updateOne(
        { _id: socket.userId },
        { isOnline: true, lastSeen: new Date() }
      ).catch(() => {});
    }

    registerChatHandlers(io, socket);

    socket.on('disconnect', async () => {
      const remaining = (connectionsByUser.get(socket.userId) || 1) - 1;

      if (remaining <= 0) {
        connectionsByUser.delete(socket.userId);
        await User.updateOne(
          { _id: socket.userId },
          { isOnline: false, lastSeen: new Date() }
        ).catch(() => {});
      } else {
        connectionsByUser.set(socket.userId, remaining);
      }
    });
  });

  return io;
}
