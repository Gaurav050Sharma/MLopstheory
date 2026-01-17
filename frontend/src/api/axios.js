import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
    withCredentials: true // Important for Cookies
});

api.interceptors.request.use(
    (config) => {
        // No need to manually attach token from localStorage anymore
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
