export interface LoginPayload {
  email: string;
  password?: string;
  keepMeLogin?: boolean;
}

export interface AdminUser {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role?: string;
  profileImage?: string;
  isVerified?: boolean;
}

export interface LoginResponseData {
  isVerified?: boolean;
  role?: string;
  accessToken?: string;
  refreshToken?: string;
  keepMeLogin?: boolean;
}

export interface ApiResponse<T = any> {
  statusCode?: number;
  success: boolean;
  message: string;
  data?: T;
  errors?: any;
}
