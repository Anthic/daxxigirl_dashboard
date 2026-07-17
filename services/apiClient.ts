/**
 * Core API client utility.
 * Toggle `USE_REAL_API` to true and provide the base URL to connect to a real backend.
 */
import axios from "axios";

export const USE_REAL_API = false;

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.dexxigirl.com/v1";

// Axios instance configured for real API integration
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request and response interceptors can be configured here
apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

/**
 * Utility to simulate a network request delay when using mock data.
 * This ensures the frontend animations and loading states behave exactly like a real-world app.
 */
export const simulateApiCall = <T>(mockData: T, delay = 800): Promise<T> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockData);
    }, delay);
  });
};
