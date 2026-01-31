import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add API key from localStorage
apiClient.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem('skyvern_api_key');
  if (apiKey) {
    config.headers['X-API-Key'] = apiKey;
  }
  return config;
});

// Error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// Helper to set API key
export function setApiKey(apiKey: string) {
  localStorage.setItem('skyvern_api_key', apiKey);
}

// Helper to get API key
export function getApiKey(): string | null {
  return localStorage.getItem('skyvern_api_key');
}

// Helper to remove API key
export function removeApiKey() {
  localStorage.removeItem('skyvern_api_key');
}
