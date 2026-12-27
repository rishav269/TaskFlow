import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  withCredentials: true,
  timeout: 15000,
});

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn);

api.interceptors.response.use(undefined, (error) => {
  const url = error.config?.url ?? '';
  if (error.response?.status === 401 && !url.startsWith('/auth/')) onUnauthorized();
  return Promise.reject(error);
});

export const errorMessage = (error) =>
  error.response?.data?.message ?? 'Cannot reach the server. Check your connection and try again.';

export const authApi = {
  me: () => api.get('/auth/me'),
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
};

export const taskApi = {
  list: (params, signal) => api.get('/tasks', { params, signal }),
  stats: (params, signal) => api.get('/tasks/stats', { params, signal }),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
};
