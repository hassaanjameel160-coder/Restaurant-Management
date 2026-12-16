import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('sh_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      const currentToken = localStorage.getItem('sh_token');
      if (currentToken && !error.config?.url?.includes('/auth/login')) {
        localStorage.removeItem('sh_token');
        localStorage.removeItem('sh_user');
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
