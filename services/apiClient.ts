/**
 * Core API client utility.
 */
import axios from "axios";

export const USE_REAL_API = true;

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8006/api/v1";

// Axios instance configured for real API integration
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor to attach Authorization header if token exists in localStorage
apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor to handle errors cleanly and handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.response?.data?.error?.message ||
      error.message ||
      "An unexpected error occurred.";

    const isAuthError =
      status === 401 ||
      (status === 403 && (message.toLowerCase().includes("unauthorized") || message.toLowerCase().includes("token"))) ||
      message.toLowerCase().includes("jwt expired") ||
      message.toLowerCase().includes("jwt malformed") ||
      message.toLowerCase().includes("invalid token");

    if (typeof window !== "undefined" && isAuthError) {
      localStorage.removeItem("auth_token");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(new Error(message));
  }
);

/**
 * Utility to simulate a network request delay when using mock data.
 */
export const simulateApiCall = <T>(mockData: T, delay = 800): Promise<T> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockData);
    }, delay);
  });
};
