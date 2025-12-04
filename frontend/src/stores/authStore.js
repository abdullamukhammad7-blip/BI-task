import { create } from 'zustand';
import api from '../api/api.js';

const useAuthStore = create((set) => ({
  token: null,
  user: null,
  login: async (login, password) => {
    const response = await api.post('/auth/login', { login, password });
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    api.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;
    set({ token: response.data.token, user: response.data.user });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common.Authorization;
    set({ token: null, user: null });
  },
  hydrateFromStorage: () => {
    const token = localStorage.getItem('token');
    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : null;
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
    set((state) => ({ ...state, token: token || state.token, user: user || state.user }));
  }
}));

export default useAuthStore;
