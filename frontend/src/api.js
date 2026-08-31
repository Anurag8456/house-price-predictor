import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 60000, // 60 seconds — accounts for cold-start delays on free-tier services
});

// Interceptor to provide friendlier error messages for timeout / network issues
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.code === 'ECONNABORTED') {
            error.friendlyMessage =
                'The prediction engine is waking up from sleep. This can take up to 30 seconds on the first request. Please try again in a moment.';
        } else if (!error.response) {
            error.friendlyMessage =
                'Cannot reach the server. Please confirm the backend is running and the URL is correct.';
        }
        return Promise.reject(error);
    }
);

export default api;