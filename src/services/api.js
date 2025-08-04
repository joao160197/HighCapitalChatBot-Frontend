import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:5044/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const login = (email, password) => apiClient.post('/auth/login', { email, password });

export const register = (userData) => apiClient.post('/auth/register', userData);

export const getBots = () => apiClient.get('/bots');

export const createBot = (name, persona) => apiClient.post('/bots', { 
    name: name,
    description: persona, 
    initialContext: persona 
});

export const getChatHistory = (botId) => apiClient.get(`/chat/${botId}/history`);

export const sendMessage = (botId, message) => apiClient.post(`/chat/${botId}/message`, { content: message });

export const clearChatHistory = (botId) => apiClient.delete(`/chat/${botId}/history`);

export const deleteBot = (botId) => apiClient.delete(`/bots/${botId}`);

export default apiClient;
