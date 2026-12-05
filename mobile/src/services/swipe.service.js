import api from './api';

export const swipeService = {
  deck: async (filters = {}) => (await api.get('/api/users/deck', { params: filters })).data,
  swipe: async (toUserId, direction) => (await api.post('/api/swipes', { toUserId, direction })).data,
  matches: async () => (await api.get('/api/matches')).data
};