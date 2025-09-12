export interface User {
  _id: string;
  email: string;
  createdAt: Date;
  lastLoginAt?: Date;
  isAdmin: boolean;
}

export interface UserSession {
  userId: string;
  email: string;
  isAdmin: boolean;
  joinedAt: Date;
}

export interface LoginRequest {
  email: string;
}

export interface OTPVerificationRequest {
  email: string;
  otp: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: User;
  message: string;
}
