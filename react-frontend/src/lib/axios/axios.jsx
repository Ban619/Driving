import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

// Add token to all requests
axiosInstance.interceptors.request.use(
    (config) => {
        // ✅ Try multiple token key names for compatibility
        const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle 401 errors globally
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear all auth-related items
            localStorage.removeItem('auth_token');
            localStorage.removeItem('token');
            localStorage.removeItem('auth_user');
            window.location.href = '/login-credentials';
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;