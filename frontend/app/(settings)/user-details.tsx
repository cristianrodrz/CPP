import React, { useState } from "react";
import {
   View,
   Text,
   TextInput,
   SafeAreaView,
   KeyboardAvoidingView,
   ScrollView,
   Platform,
   Pressable,
} from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { getStyles } from "@/constants/styles";
import { apiService } from "@/service/api";
import { BackendUser } from "@/types/auth";
import * as SecureStore from "expo-secure-store";
import ToastMessage from "@/components/ui/ToastMessage";

const UserDetails: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const router = useRouter();
   const { user, getAccessToken, updateUser } = useAuth();
   const [toastVisible, setToastVisible] = useState(false);
   const [toastMessage, setToastMessage] = useState("");
   const [toastType, setToastType] = useState<"success" | "error">("error");

   const [name, setName] = useState(user?.name ?? "");
   const [email, setEmail] = useState(user?.email ?? "");

   const handleUpdateProfile = async () => {
      if (!name.trim() || !email.trim()) {
         setToastMessage("Name and Email cannot be empty.");
         setToastVisible(true);
         return;
      }
      try {
         const accessToken = await getAccessToken();
         if (!user?.id || !accessToken) {
            setToastMessage("No user id or access token");
            setToastVisible(true);
            return;
         }

         const updatedUser = await apiService.patch<BackendUser>(
            `/users/${user.id}`,
            { name, email },
            accessToken,
         );

         await SecureStore.setItemAsync(
            "userInfo",
            JSON.stringify(updatedUser),
         );
         updateUser(updatedUser);

         setName(updatedUser.name);
         setEmail(updatedUser.email);

         setToastMessage("Profile updated successfully!");
         setToastType("success");
         setToastVisible(true);
         setTimeout(() => {
            setToastVisible(false);
            router.replace("/profile");
         }, 1200);
      } catch (error) {
         if (error instanceof Error) {
            setToastMessage(error.message);
            setToastVisible(true);
         }
         console.error("Failed to update profile", error);
      }
   };

   return (
      <SafeAreaView style={styles.safeArea}>
         <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardAvoidingView}
         >
            <ToastMessage
               visible={toastVisible}
               message={toastMessage}
               onHide={() => setToastVisible(false)}
               type={toastType}
            />
            <ScrollView
               contentContainerStyle={styles.scrollViewContent}
               keyboardShouldPersistTaps="handled"
            >
               <View style={styles.formContainer}>
                  <Text style={styles.title}>User Details</Text>

                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="person"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="Name"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={name}
                        editable={true}
                        onChangeText={setName}
                     />
                  </View>
                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="email"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={email}
                        editable={true}
                        onChangeText={setEmail}
                     />
                  </View>
                  <Pressable
                     style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                     ]}
                     onPress={handleUpdateProfile}
                  >
                     <Text style={styles.buttonText}>Update</Text>
                  </Pressable>
                  <Pressable
                     style={({ pressed }) => [
                        styles.cancelButton,
                        pressed && styles.cancelButtonPressed,
                     ]}
                     onPress={() => {
                        setName(user?.name ?? "");
                        setEmail(user?.email ?? "");
                        router.back();
                     }}
                  >
                     <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>
               </View>
            </ScrollView>
         </KeyboardAvoidingView>
      </SafeAreaView>
   );
};

export default UserDetails;
