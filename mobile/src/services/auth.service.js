import api from './api';

export const authService = {
  register: async (formData) => {
    const { data } = await api.post('/api/auth/register', formData);
    return data;
  },
  login: async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    return data;
  },
  logout: async () => {
    await api.post('/api/auth/logout');
  }
};
