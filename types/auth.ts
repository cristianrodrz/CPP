export interface LoginRequest {
   email: string;
   password: string;
}

export interface SignUpRequest {
   email: string;
   password: string;
   name: string;
}

export interface LoginResponse {
   access_token: string;
   refresh_token: string;
}

export interface BackendUser {
   id: number;
   name: string;
   email: string;
   active: boolean;
   verified: boolean;
   role: string;
}

export type SignUpResponse = BackendUser;
