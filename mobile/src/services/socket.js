import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';
import { getAccessToken } from '../utils/storage';
import { refreshAccessToken } from './api';

let socket = null;
let refreshing = false;

export async function connectSocket() {
  if (socket) {
    if (!socket.connected) socket.connect();
    return socket;
  }

  socket = io(SOCKET_URL, {
    // El token se lee en cada intento para sobrevivir a la expiración del access token.
    auth: (cb) => {
      getAccessToken()
        .then((token) => cb({ token }))
        .catch(() => cb({}));
    },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000
  });

  // Si el servidor rechaza el token, se renueva una vez y se reintenta.
  socket.on('connect_error', async (error) => {
    if (refreshing || error.message !== 'unauthorized') return;

    refreshing = true;
    try {
      await refreshAccessToken();
      socket.connect();
    } catch {
      // La próxima petición HTTP cerrará la sesión si el refresh ya no sirve.
    } finally {
      refreshing = false;
    }
  });

  return socket;
}

export const getSocket = () => socket;

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
