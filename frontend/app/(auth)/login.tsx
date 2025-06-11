import { Link, useRouter } from "expo-router";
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
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const { signIn } = useAuth();
   const router = useRouter();

   const [form, setForm] = useState({
      email: "",
      password: "",
   });
   const [errors, setErrors] = useState({
      emailError: null as string | null,
      passwordError: null as string | null,
   });
   const [toast, setToast] = useState({
      message: "",
      visible: false,
   });
   const [isLoading, setIsLoading] = useState(false);
   const [showPassword, setShowPassword] = useState(false);

   const validateLoginForm = () => {
      const newErrors = {
         emailError: null as string | null,
         passwordError: null as string | null,
      };

      if (!form.email.trim()) newErrors.emailError = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email))
         newErrors.emailError = "Email is invalid";

      if (!form.password.trim())
         newErrors.passwordError = "Password is required";

      setErrors(newErrors);
      return newErrors.emailError == null && newErrors.passwordError == null;
   };

   const handleLogin = async () => {
      if (!validateLoginForm()) return;

      setIsLoading(true);

      const newToast = {
         message: "",
         visible: false,
      };

      try {
         const response = await apiService.post<
            LoginResponse,
            { email: string; password: string }
         >("/users/login", {
            email: form.email,
            password: form.password,
         });

         console.log("Login successful:", response);
         await signIn(response);
         setForm({ email: "", password: "" });
         router.push("/(app)");
      } catch (error) {
         newToast.message = "Login failed. An unexpected error occurred.";
         newToast.visible = true;

         if (error instanceof Error) {
            if (error.message?.toLowerCase().includes("invalid"))
               newToast.message = "Incorrect email or password.";
            else if (error.message?.toLowerCase().includes("at least"))
               newToast.message = "Password must have at least 8 characters";
         }

         setToast(newToast);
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
               visible={toast.visible}
               message={toast.message}
               onHide={() => setToast({ message: "", visible: false })}
            />
            <ScrollView
               contentContainerStyle={styles.scrollViewContent}
               keyboardShouldPersistTaps="handled"
            >
               <View style={styles.formContainer}>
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
                  <Text style={styles.title}>Welcome back</Text>

                  <View
                     style={[
                        styles.inputGroup,
                        errors.emailError && {
                           borderColor: Colors.light.error,
                           borderWidth: 1.2,
                        },
                     ]}
                  >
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
                        value={form.email}
                        onChangeText={(email) => setForm({ ...form, email })}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                        textContentType="emailAddress"
                     />
                  </View>

                  {errors.emailError && (
                     <Text style={styles.errorText}>{errors.emailError}</Text>
                  )}

                  <View
                     style={[
                        styles.inputGroup,
                        errors.passwordError && {
                           borderColor: Colors.light.error,
                           borderWidth: 1.2,
                        },
                     ]}
                  >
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
                        value={form.password}
                        onChangeText={(password) =>
                           setForm({ ...form, password })
                        }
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
                  {errors.passwordError && (
                     <Text style={styles.errorText}>
                        {errors.passwordError}
                     </Text>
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
