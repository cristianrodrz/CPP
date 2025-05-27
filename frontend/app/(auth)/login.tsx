import { Link } from "expo-router";
import React, { useState } from "react";
import {
   View,
   Text,
   TextInput,
   SafeAreaView,
   KeyboardAvoidingView,
   Platform,
   Pressable,
   ActivityIndicator,
   ScrollView,
   Image,
   Alert,
} from "react-native";

import ToastMessage from "@/components/ui/ToastMessage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService } from "@/service/api";
import { LoginResponse } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";
import { Colors } from "@/constants/colors";
import { getStyles } from "@/constants/styles";

const LoginScreen: React.FC = () => {
   const { signIn } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [isLoading, setIsLoading] = useState(false);
   const [emailError, setEmailError] = useState<string | null>(null);
   const [passwordError, setPasswordError] = useState<string | null>(null);
   const [apiError, setApiError] = useState<string | null>(null);
   const [toastVisible, setToastVisible] = useState(false);
   const [toastMessage, setToastMessage] = useState("");
   const [showPassword, setShowPassword] = useState(false);

   const validateLoginForm = () => {
      let isValid = true;
      setEmailError(null);
      setPasswordError(null);
      setApiError(null);
      setToastVisible(false);

      if (!email.trim()) {
         setToastMessage("Email is required");
         setToastVisible(true);
         return false;
      } else if (!/\S+@\S+\.\S+/.test(email)) {
         setToastMessage("Email is invalid");
         setToastVisible(true);
         return false;
      }

      if (!password.trim()) {
         setToastMessage("Password is required");
         setToastVisible(true);
         return false;
      }

      return isValid;
   };

   const handleLogin = async () => {
      if (!validateLoginForm()) {
         return;
      }

      setIsLoading(true);
      setApiError(null);

      try {
         const response = await apiService.post<
            LoginResponse,
            { email: string; password: string }
         >("/users/login", {
            email,
            password,
         });

         console.log("Login successful:", response);
         await signIn(response);
      } catch (error) {
         if (error instanceof Error) {
            setApiError(error.message);
            setToastMessage("Login Failed, An unexpected error occurred.");
            setToastVisible(true);
         } else {
            setApiError("An unexpected error occurred during login.");
            setToastMessage("Login Failed, An unexpected error occurred.");
            setToastVisible(true);
            Alert.alert("Login Failed", "An unexpected error occurred.");
         }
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
                  <View style={styles.logoContainer}>
                     <Image
                        source={
                           colorScheme === "light"
                              ? require("@/assets/images/adaptit_logo_dark.png")
                              : require("@/assets/images/adaptit_logo_light.png")
                        }
                        style={styles.logo}
                     />
                  </View>
                  <Text style={styles.title}>Welcome Back</Text>
                  {apiError && (
                     <Text style={[styles.errorText, styles.apiErrorText]}>
                        {apiError}
                     </Text>
                  )}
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
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                        textContentType="emailAddress"
                     />
                  </View>
                  {emailError && (
                     <Text style={styles.errorText}>{emailError}</Text>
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
                        placeholder="Password"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoComplete="current-password"
                        textContentType="password"
                     />
                     <Pressable
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.eyeButton}
                     >
                        <MaterialIcons
                           name={showPassword ? "visibility-off" : "visibility"}
                           size={20}
                           color={Colors[colorScheme].icon}
                        />
                     </Pressable>
                  </View>
                  {passwordError && (
                     <Text style={styles.errorText}>{passwordError}</Text>
                  )}
                  <Link href="/(auth)/forgot-password" asChild>
                     <Pressable style={styles.forgotPasswordContainer}>
                        <Text style={styles.forgotPasswordText}>
                           Forgot Password?
                        </Text>
                     </Pressable>
                  </Link>
                  <Pressable
                     style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                        isLoading && styles.buttonDisabled,
                     ]}
                     onPress={handleLogin}
                     disabled={isLoading}
                  >
                     {isLoading ? (
                        <ActivityIndicator color={Colors.dark.text} />
                     ) : (
                        <Text style={styles.buttonText}>Login</Text>
                     )}
                  </Pressable>
                  <View style={styles.footer}>
                     <Text style={styles.footerText}>
                        Do not have an account?{" "}
                     </Text>
                     <Link href="/(auth)/signup" replace asChild>
                        <Pressable>
                           <Text style={styles.linkText}>Sign Up</Text>
                        </Pressable>
                     </Link>
                  </View>
               </View>
            </ScrollView>
         </KeyboardAvoidingView>
      </SafeAreaView>
   );
};

export default LoginScreen;
