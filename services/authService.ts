import { apiClient } from "./apiClient";
import { AdminUser, ApiResponse, LoginPayload, LoginResponseData } from "@/types/auth";

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<LoginResponseData>> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>(
      "/auth/login-with-email",
      payload
    );
    if (response.data?.data?.accessToken && typeof window !== "undefined") {
      localStorage.setItem("auth_token", response.data.data.accessToken);
    }
    return response.data;
  },

  async getMe(): Promise<ApiResponse<AdminUser>> {
    const response = await apiClient.get<ApiResponse<AdminUser>>("/auth/get-me");
    return response.data;
  },

  async logout(): Promise<ApiResponse<null>> {
    try {
      const response = await apiClient.post<ApiResponse<null>>("/auth/logout");
      return response.data;
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_token");
      }
    }
  },
};
