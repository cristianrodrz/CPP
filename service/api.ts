const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const apiService = {
   post: async <TResponse, TRequest = Record<string, any>>(
      endpoint: string,
      data: TRequest,
      token?: string,
   ): Promise<TResponse> => {
      try {
         const headers: HeadersInit = {
            "Content-Type": "application/json",
         };
         if (token) {
            headers["Authorization"] = `Bearer ${token}`;
         }

         const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "POST",
            headers,
            body: JSON.stringify(data),
         });

         if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = errorText;
            try {
               const errorJson = JSON.parse(errorMessage);
               errorMessage =
                  errorJson.message ||
                  errorJson.error ||
                  errorJson.detail ||
                  errorText;
            } catch (e) {
               console.log(`api at post ${endpoint} ${e}`);
            }
            throw new Error(
               errorMessage ||
                  `HTTP error ${response.status}: ${response.statusText}`,
            );
         }
         const contentType = response.headers.get("content-type");
         if (contentType && contentType.includes("application/json")) {
            return response.json() as Promise<TResponse>;
         } else {
            const textResponses = await response.text();
            return textResponses as TResponse;
         }
      } catch (error) {
         console.warn(`API POST Error (${endpoint}):`, error);
         if (error instanceof Error) {
            throw new Error(
               error.message || "An unknown network error occurred.",
            );
         }
         throw new Error("An unknown network error occurred.");
      }
   },
   patch: async <TResponse, TRequest = Record<string, any>>(
      endpoint: string,
      data: TRequest,
      token?: string,
   ): Promise<TResponse> => {
      try {
         const headers: HeadersInit = {
            "Content-Type": "application/json",
         };
         if (token) headers["Authorization"] = `Bearer ${token}`;
         const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "PATCH",
            headers,
            body: JSON.stringify(data),
         });
         if (!response.ok) throw new Error(await response.text());
         return response.json();
      } catch (e) {
         throw e;
      }
   },
   get: async <TResponse>(
      endpoint: string,
      token?: string,
   ): Promise<TResponse> => {
      try {
         const headers: HeadersInit = {
            "Content-Type": "application/json",
         };
         if (token) {
            headers["Authorization"] = `Bearer ${token}`;
         }

         const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "GET",
            headers,
         });

         if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = errorText;
            try {
               const errorJson = JSON.parse(errorMessage);
               errorMessage =
                  errorJson.message ||
                  errorJson.error ||
                  errorJson.detail ||
                  errorText;
            } catch (e) {
               console.log(`api at get ${e}`);
            }
            throw new Error(
               errorMessage ||
                  `HTTP error ${response.status}: ${response.statusText}`,
            );
         }
         return response.json() as Promise<TResponse>;
      } catch (error) {
         console.warn(`API GET Error (${endpoint}):`, error);
         if (error instanceof Error) {
            throw new Error(
               error.message || "An unknown network error occurred.",
            );
         }
         throw new Error("An unknown network error occurred.");
      }
   },
};
