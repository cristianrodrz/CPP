import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import { StyleSheet, Button, View, Text, Pressable } from "react-native";

import { useAuth } from "@/context/AuthContext";
import { Link, useRouter } from "expo-router";
export default function AppIndexScreen() {
   const { signOut, user, accessToken } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const router = useRouter();
   const styles = getStyles(colorScheme);

   const handleLogout = async () => {
      await signOut();
   };

   return (
      <View style={styles.container}>
         <Text style={styles.title}>Welcome to the App!</Text>
         {user && (
            <>
               <Text style={styles.userInfo}>Name: {user.name}</Text>
               <Text style={styles.userInfo}>Email: {user.email}</Text>
               <Text style={styles.userInfo}>User ID: {user.id}</Text>
            </>
         )}
         {accessToken && (
            <Text style={styles.tokenInfo}>Access Token present</Text>
         )}
         {/*<View style={styles.buttonContainer}>*/}
         {/*   <Button*/}
         {/*      title="Log Out"*/}
         {/*      onPress={handleLogout}*/}
         {/*      color={Colors[colorScheme].tint}*/}
         {/*   />*/}
         {/*</View>*/}
         {/*<Link href="/change-password" asChild>*/}
         {/*   <Pressable>*/}
         {/*      <Text>Change Password</Text>*/}
         {/*   </Pressable>*/}
         {/*</Link>*/}
      </View>
   );
}

const getStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      container: {
         flex: 1,
         justifyContent: "center",
         alignItems: "center",
         padding: 20,
         backgroundColor: Colors[colorScheme].background,
      },
      title: {
         fontSize: 24,
         fontWeight: "bold",
         marginBottom: 20,
         color: Colors[colorScheme].text,
      },
      userInfo: {
         fontSize: 16,
         marginBottom: 10,
         color: Colors[colorScheme].text,
      },
      tokenInfo: {
         fontSize: 12,
         color: Colors[colorScheme].icon,
         marginVertical: 10,
      },
      buttonContainer: {
         marginTop: 30,
      },
   });
