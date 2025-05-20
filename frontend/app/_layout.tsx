import {
   DarkTheme,
   DefaultTheme,
   NavigationContainer,
   ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import React, { useEffect } from "react";

import { useColorScheme } from "@/hooks/useColorScheme";
import { useAuth, AuthProvider } from "@/context/AuthContext";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
   const colorScheme = useColorScheme();
   // Get auth state, accessToken for logging
   const { isAuthenticated, isLoading, accessToken } = useAuth();
   const segments = useSegments();
   const router = useRouter();

   useEffect(() => {
      const isInAuthGroup = segments[0] === "(auth)";

      if (!isLoading) {
         if (isAuthenticated && isInAuthGroup) {
            router.replace("/(app)");
         } else if (!isAuthenticated && !isInAuthGroup) {
            console.log("User is not authenticated, redirecting to login...");
            router.replace("/(auth)/login");
         }
         SplashScreen.hideAsync();
      }
   }, [isAuthenticated, isLoading, segments, router, accessToken]);

   if (isLoading) {
      return null;
   }

   return (
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
         <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(app)" options={{ headerShown: false }} />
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
