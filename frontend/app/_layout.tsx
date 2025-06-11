import React from "react";
import {
   DarkTheme,
   DefaultTheme,
   ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";

import { useColorScheme } from "@/hooks/useColorScheme";
import { useAuth, AuthProvider } from "@/context/AuthContext";

function RootLayoutNav() {
   const colorScheme = useColorScheme();
   const { isAuthenticated } = useAuth();

   return (
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
         <Stack>
            <Stack.Protected guard={isAuthenticated}>
               <Stack.Screen name="(app)" options={{ headerShown: false }} />
               <Stack.Screen
                  name="(settings)"
                  options={{ headerShown: false }}
               />
            </Stack.Protected>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
         </Stack>
      </ThemeProvider>
   );
}

export default function RootLayout() {
   const [loaded] = useFonts({
      SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
   });

   if (!loaded) {
      return null;
   }

   return (
      <AuthProvider>
         <RootLayoutNav />
      </AuthProvider>
   );
}
