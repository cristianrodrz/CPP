import { Colors } from "@/constants/colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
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
   Image,
   Alert,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { apiService } from "@/service/api";
import { SignUpRequest, BackendUser } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";
import ToastMessage from "@/components/ui/ToastMessage";
import { getStyles } from "@/constants/styles";

const SignUpScreen: React.FC = () => {
   const { processSignupSuccess } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const router = useRouter();

   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [name, setName] = useState("");
   const [isLoading, setIsLoading] = useState(false);
   const [emailError, setEmailError] = useState<string | null>(null);
   const [passwordError, setPasswordError] = useState<string | null>(null);
   const [confirmPasswordError, setConfirmPasswordError] = useState<
      string | null
   >(null);
   const [nameError, setNameError] = useState<string | null>(null);
   const [apiError, setApiError] = useState<string | null>(null);
   const [toastVisible, setToastVisible] = useState(false);
   const [toastMessage, setToastMessage] = useState("");
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

   const validateSignUpForm = (): boolean => {
      let isValid = true;
      setEmailError(null);
      setPasswordError(null);
      setConfirmPasswordError(null);
      setNameError(null);
      setToastVisible(false);

      if (!email.trim()) {
         setToastMessage("Email is required");
         setToastVisible(true);
         return false;
      } else if (!/\S+@\S+\.\S+/.test(email)) {
         setEmailError("Invalid email format.");
         setToastMessage("Invalid email format.");
         setToastVisible(true);
         return false;
      }

      if (!password.trim()) {
         setToastMessage("Password is required");
         setToastVisible(true);
         return false;
      }

      if (!confirmPassword.trim()) {
         setToastMessage("Confirm password is required");
         setToastVisible(true);
         return false;
      } else if (password !== confirmPassword) {
         setToastMessage("Password doesn't match");
         setToastVisible(true);
         return false;
      }

      if (!name.trim()) {
         setToastMessage("Name is required");
         setToastVisible(true);
         return false;
      }

      return isValid;
   };

   const handleSignup = async () => {
      if (!validateSignUpForm()) {
         return;
      }
      setIsLoading(true);
      setApiError(null);

      try {
         const userData = await apiService.post<BackendUser, SignUpRequest>(
            "/users/registration",
            {
               email,
               password,
               name,
            },
         );
         console.log("Signup successful:", userData);
         processSignupSuccess(userData);
         Alert.alert("Success", "Account created successfully!");
         router.replace("/(auth)/login");
      } catch (error) {
         if (error instanceof Error) {
            setApiError(error.message);
            setToastMessage(error.message);
            setToastVisible(true);
            if (
               error.message.toLowerCase().includes("email is already in use")
            ) {
               setToastMessage("Account already exists");
            } else {
               setToastMessage(
                  error.message || "Signup failed. Please try again.",
               );
            }
         } else {
            setApiError("An unexpected error occurred during signup.");
            setToastMessage("Signup failed. Please try again.");
            setToastVisible(true);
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
                        source={require("@/assets/images/adaptit_logo_dark.png")}
                        style={styles.logo}
                     />
                  </View>
                  <Text style={styles.title}>Create Account</Text>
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
                        autoComplete="new-password"
                        textContentType="newPassword"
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
                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="lock-outline"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="Confirm Password"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showConfirmPassword}
                        autoComplete="new-password"
                        textContentType="newPassword"
                     />
                     <Pressable
                        onPress={() =>
                           setShowConfirmPassword(!showConfirmPassword)
                        }
                        style={styles.eyeButton}
                     >
                        <MaterialIcons
                           name={
                              showConfirmPassword
                                 ? "visibility-off"
                                 : "visibility"
                           }
                           size={20}
                           color={Colors[colorScheme].icon}
                        />
                     </Pressable>
                  </View>
                  {confirmPasswordError && (
                     <Text style={styles.errorText}>
                        {confirmPasswordError}
                     </Text>
                  )}
                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="person"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="Full Name"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={name}
                        onChangeText={setName}
                        autoComplete="name"
                     />
                  </View>
                  {nameError && (
                     <Text style={styles.errorText}>{nameError}</Text>
                  )}
                  <Pressable
                     style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                        isLoading && styles.buttonDisabled,
                     ]}
                     onPress={handleSignup}
                     disabled={isLoading}
                  >
                     {isLoading ? (
                        <ActivityIndicator color={Colors.dark.text} />
                     ) : (
                        <Text style={styles.buttonText}>Create Account</Text>
                     )}
                  </Pressable>
                  <View style={styles.footer}>
                     <Text style={styles.footerText}>
                        Already have an account?{" "}
                     </Text>
                     <Link href="/(auth)/login" replace asChild>
                        <Pressable>
                           <Text style={styles.linkText}>Log In</Text>
                        </Pressable>
                     </Link>
                  </View>
               </View>
            </ScrollView>
         </KeyboardAvoidingView>
      </SafeAreaView>
   );
};

export default SignUpScreen;
