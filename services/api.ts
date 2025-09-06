import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_URL = 'http://localhost:8080'; // Backend portunuza göre güncelleyin

const api = axios.create({
    baseURL: API_URL,
});

// Request interceptor: Token varsa header'a ekle
api.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    if (token?.access_token) {
        config.headers.Authorization = `Bearer ${token.access_token}`;
    }
    return config;
});

export const authApi = {
    login: async (data: any) => {
        const response = await api.post('/auth/login', data);
        return response.data;
    },
    register: async (data: any) => {
        const payload = {
            name: data.fullName,
            email: data.email,
            password: data.password
        };
        const response = await api.post('/auth/register', payload);
        return response.data;
    },
    logout: async () => {
        const response = await api.post('/auth/logout');
        return response.data;
    },
    getMe: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    }
};

export default api;
