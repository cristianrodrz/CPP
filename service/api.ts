import { getItemAsync } from "expo-secure-store";
import { refreshToken } from "./auth/refresh-token";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

type HTTPMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const _apiRequest = async <TResponse, TRequest = Record<string, any>>(
   method: HTTPMethod,
   endpoint: string,
   retry: boolean,
   data?: TRequest,
   token?: string,
): Promise<TResponse> => {
   try {
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) {
         headers["Authorization"] = `Bearer ${token}`;
      }

      // Make the request
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
         method,
         headers,
         body: JSON.stringify(data),
      });

      if (response.status === 401 && retry) {
         console.log("Request failed. Attempting to retry...");
         // Refresh the token and make a second attempt
         await refreshToken();
         const newToken = await getItemAsync("accessToken");

         if (newToken)
            return _apiRequest(method, endpoint, false, data, newToken);
      }

      if (!response.ok) {
         const errorText = await response.text();
         let errorMessage = errorText;
         const errorJson = JSON.parse(errorMessage);
         errorMessage =
            errorJson.message ||
            errorJson.error ||
            errorJson.detail ||
            errorText;

         throw new Error(
            errorMessage ||
               `HTTP error ${response.status}: ${response.statusText}`,
         );
      }

      const contentType = response.headers.get("content-type");
      if (contentType?.includes("application/json")) {
         return response.json() as Promise<TResponse>;
      } else {
         const textResponse = await response.text();
         return textResponse as TResponse;
      }
   } catch (error) {
      console.warn(`API ${method} Error (${endpoint}):`, error);
      throw new Error(
         error instanceof Error
            ? error.message
            : "An unknown network error occurred.",
      );
   }
};

export const apiService = {
   post: async <TResponse, TRequest = Record<string, any>>(
      endpoint: string,
      options?: {
         data?: TRequest;
         token?: string;
         retry?: boolean;
      },
   ): Promise<TResponse> => {
      const { token, data, retry = true } = options || {};
      return _apiRequest("POST", endpoint, retry, data, token);
   },
   patch: async <TResponse, TRequest = Record<string, any>>(
      endpoint: string,
      options?: {
         data?: TRequest;
         token?: string;
         retry?: boolean;
      },
   ): Promise<TResponse> => {
      const { token, data, retry = true } = options || {};
      return _apiRequest("PATCH", endpoint, retry, data, token);
   },
   put: async <TResponse, TRequest = Record<string, any>>(
      endpoint: string,
      options?: {
         data?: TRequest;
         token?: string;
         retry?: boolean;
      },
   ): Promise<TResponse> => {
      const { token, data, retry = true } = options || {};
      return _apiRequest("PUT", endpoint, retry, data, token);
   },
   delete: async <TResponse>(
      endpoint: string,
      options?: {
         token?: string;
         retry?: boolean;
      },
   ): Promise<TResponse> => {
      const { token, retry = true } = options || {};
      return _apiRequest("DELETE", endpoint, retry, undefined, token);
   },
   get: async <TResponse>(
      endpoint: string,
      options?: {
         token?: string;
         retry?: boolean;
      },
   ): Promise<TResponse> => {
      const { token, retry = true } = options || {};
      return _apiRequest("GET", endpoint, retry, undefined, token);
   },
};
