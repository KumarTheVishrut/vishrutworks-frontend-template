import axios from 'axios';

declare global {
  interface Window {
    __clerkGetToken?: () => Promise<string | null>;
  }
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Clerk JWT to every outbound request
apiClient.interceptors.request.use(async (config) => {
  // getToken must be called from within a Clerk context
  // Pass token via a module-level setter from a top-level hook
  if (typeof window !== 'undefined') {
    const token = await window.__clerkGetToken?.();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Centralized error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/sign-in';
      }
    }
    return Promise.reject(error);
  }
);
