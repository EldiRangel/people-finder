import axios, { create } from 'axios';
import { API_URL } from '../config';
import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from '../utils/storage';

const api = create({ baseURL: API_URL });

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

// Renueva el par de tokens. La usan tanto el interceptor HTTP como el socket.
export async function refreshAccessToken() {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) throw new Error('No hay refresh token');

  const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
  await saveTokens(data.accessToken, data.refreshToken || refreshToken);
  return data.accessToken;
}

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const isRefreshCall = original?.url?.includes('/api/auth/refresh');

    if (err.response?.status === 401 && original && !original._retry && !isRefreshCall) {
      original._retry = true;

      try {
        const accessToken = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (refreshError) {
        await clearTokens();
        unauthorizedHandler?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(err);
  }
);

export default api;
