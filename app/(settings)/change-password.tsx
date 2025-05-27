import { Colors } from "@/constants/colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
   View,
   Text,
   TextInput,
   StyleSheet,
   SafeAreaView,
   KeyboardAvoidingView,
   Platform,
   Pressable,
   ActivityIndicator,
   ScrollView,
   Alert,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { apiService } from "@/service/api";
import ToastMessage from "@/components/ui/ToastMessage";
import { getStyles } from "@/constants/styles";

const ChangePasswordScreen: React.FC = () => {
   const { accessToken } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   const [currentPassword, setCurrentPassword] = useState("");
   const [newPassword, setNewPassword] = useState("");
   const [isLoading, setIsLoading] = useState(false);
   const [currentError, setCurrentError] = useState<string | null>(null);
   const [newError, setNewError] = useState<string | null>(null);
   const [apiError, setApiError] = useState<string | null>(null);
   const [toastVisible, setToastVisible] = useState(false);
   const [toastMessage, setToastMessage] = useState("");
   const [showCurrentPassword, setShowCurrentPassword] = useState(false);
   const [showNewPassword, setShowNewPassword] = useState(false);

   const validateForm = () => {
      let valid = true;
      setCurrentError(null);
      setNewError(null);
      setApiError(null);
      setToastVisible(false);

      if (!currentPassword.trim()) {
         setToastMessage("Current password is required");
         setToastVisible(true);
         valid = false;
      }
      if (!newPassword.trim()) {
         setToastMessage("New password is required");
         setToastVisible(true);
         valid = false;
      } else if (newPassword.length < 6) {
         setToastMessage("New password must be at least 6 characters");
         setToastVisible(true);
         valid = false;
      }

      return valid;
   };

   const handleChange = async () => {
      if (!validateForm()) return;

      setIsLoading(true);
      try {
         if (!accessToken) {
            setToastMessage("Authentication token is missing");
            setToastVisible(true);
            return;
         }
         await apiService.post(
            "/change-password",
            {
               current_password: currentPassword,
               new_password: newPassword,
            },
            accessToken,
         );
         setToastMessage("Password changed successfully");
         setToastVisible(true);
         setCurrentPassword("");
         setNewPassword("");
      } catch (error: any) {
         const message =
            error instanceof Error ? error.message : "Unexpected error";
         setApiError(message);
         setToastMessage("Failed to change password");
         setToastVisible(true);
         Alert.alert("Change Password Failed", message);
      } finally {
         setIsLoading(false);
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
            />
            <ScrollView
               contentContainerStyle={styles.scrollViewContent}
               keyboardShouldPersistTaps="handled"
            >
               <View style={styles.container}>
                  <Text style={styles.title}>Change Password</Text>
                  {apiError && (
                     <Text style={[styles.errorText, styles.apiErrorText]}>
                        {apiError}
                     </Text>
                  )}

                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="lock"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="Current Password"
                        placeholderTextColor={Colors[colorScheme].icon}
                        secureTextEntry={!showCurrentPassword}
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        textContentType="password"
                        autoComplete="password"
                     />
                     <Pressable
                        onPress={() =>
                           setShowCurrentPassword(!showCurrentPassword)
                        }
                        style={styles.eyeButton}
                     >
                        <MaterialIcons
                           name={
                              showCurrentPassword
                                 ? "visibility-off"
                                 : "visibility"
                           }
                           size={20}
                           color={Colors[colorScheme].icon}
                        />
                     </Pressable>
                  </View>
                  {currentError && (
                     <Text style={styles.errorText}>{currentError}</Text>
                  )}

                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="lock-outline"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="New Password"
                        placeholderTextColor={Colors[colorScheme].icon}
                        secureTextEntry={!showNewPassword}
                        value={newPassword}
                        onChangeText={setNewPassword}
                        textContentType="newPassword"
                        autoComplete="password-new"
                     />
                     <Pressable
                        onPress={() => setShowNewPassword(!showNewPassword)}
                        style={styles.eyeButton}
                     >
                        <MaterialIcons
                           name={
                              showNewPassword ? "visibility-off" : "visibility"
                           }
                           size={20}
                           color={Colors[colorScheme].icon}
                        />
                     </Pressable>
                  </View>
                  {newError && <Text style={styles.errorText}>{newError}</Text>}

                  <Pressable
                     style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                        isLoading && styles.buttonDisabled,
                     ]}
                     onPress={handleChange}
                     disabled={isLoading}
                  >
                     {isLoading ? (
                        <ActivityIndicator color={Colors.dark.text} />
                     ) : (
                        <Text style={styles.buttonText}>Submit</Text>
                     )}
                  </Pressable>
               </View>
            </ScrollView>
         </KeyboardAvoidingView>
      </SafeAreaView>
   );
};

export default ChangePasswordScreen;
