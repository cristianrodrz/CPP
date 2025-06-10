// /service/auth/refreshToken.ts
import { getItemAsync, setItemAsync } from "expo-secure-store";
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const refreshToken = async () => {
   const storedRefreshToken = await getItemAsync("refreshToken");
   if (!storedRefreshToken) {
      throw new Error("No refresh token found");
   }

   const response = await fetch(`${API_BASE_URL}/users/refresh`, {
      method: "POST",
      headers: {
         Authorization: `Bearer ${storedRefreshToken}`,
      },
   });

   if (!response.ok) {
      throw new Error("Failed to refresh token");
   }

   const data = await response.json();

   await setItemAsync("accessToken", data.accessToken);
   if (data.refreshToken) {
      await setItemAsync("refreshToken", data.refreshToken);
   }

   console.log("Token refreshed successfully.");
};
