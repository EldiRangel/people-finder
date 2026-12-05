import api from './api';

export const userService = {
  me: async () => (await api.get('/api/users/me')).data,
  stats: async () => (await api.get('/api/users/me/stats')).data,
  update: async (formData) => {
    const { data } = await api.put('/api/users/me', formData);
    return data;
  },
  removePhoto: async () => (await api.delete('/api/users/me/photo')).data,
  deleteAccount: async () => (await api.delete('/api/users/me')).data
};
