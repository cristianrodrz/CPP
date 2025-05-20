export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  userId: number;
  email: string;
}

export interface SignupResponse {
  message?: string;
}

export type ForgotPasswordResponse = string;
