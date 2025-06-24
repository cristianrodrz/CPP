import React from "react";
import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { getCommonStyles } from "@/constants/styles";

const AuthenticatedLayout: React.FC = () => {
   const { isAuthenticated } = useAuth();
   const { colors } = useTheme();
   const commonStyles = getCommonStyles(colors);

   return (
      <SafeAreaView style={commonStyles.safeArea}>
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
      </SafeAreaView>
   );
};

export default AuthenticatedLayout;
