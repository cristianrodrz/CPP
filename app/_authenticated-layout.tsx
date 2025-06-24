import React from "react";
import { useAuth } from "@/context/AuthContext";
import { Stack } from "expo-router";

const AuthenticatedLayout: React.FC = () => {
   const { isAuthenticated } = useAuth();

   return (
      <Stack>
         <Stack.Protected guard={isAuthenticated}>
            <Stack.Screen name="(app)" options={{ headerShown: false }} />
            <Stack.Screen name="(settings)" options={{ headerShown: false }} />
         </Stack.Protected>
         <Stack.Screen name="(auth)" options={{ headerShown: false }} />
         <Stack.Screen name="+not-found" />
      </Stack>
   );
};

export default AuthenticatedLayout;
