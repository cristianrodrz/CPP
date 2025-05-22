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

const SignUpScreen: React.FC = () => {
   const { processSignupSuccess } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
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

   const styles = getStyles(colorScheme);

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

const getStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      safeArea: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
      },
      keyboardAvoidingView: {
         flex: 1,
      },
      scrollViewContent: {
         flexGrow: 1,
         justifyContent: "center",
         paddingVertical: 20,
      },
      container: {
         flex: 1,
         justifyContent: "center",
         paddingHorizontal: 24,
      },
      logoContainer: {
         alignItems: "center",
         marginBottom: 40,
      },
      logo: {
         width: 200,
         height: 80,
      },
      title: {
         fontSize: 26,
         fontWeight: "700",
         color: Colors[colorScheme].text,
         textAlign: "center",
         marginBottom: 8,
      },
      inputGroup: {
         flexDirection: "row",
         alignItems: "center",
         backgroundColor: colorScheme === "light" ? "#F0F0F0" : "#2C2C2E",
         borderRadius: 12,
         marginBottom: 18,
         paddingHorizontal: 12,
         height: 52,
      },
      inputIcon: {
         marginRight: 10,
      },
      input: {
         flex: 1,
         height: "100%",
         fontSize: 16,
         color: Colors[colorScheme].text,
      },
      eyeButton: {
         padding: 10,
      },
      button: {
         backgroundColor: Colors.light.tint,
         paddingVertical: 16,
         borderRadius: 12,
         alignItems: "center",
         justifyContent: "center",
         minHeight: 52,
         marginTop: 24,
         opacity: 1,
         shadowColor: "#000",
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.1,
         shadowRadius: 4,
         elevation: 3,
      },
      buttonPressed: {
         opacity: 0.85,
         transform: [{ scale: 0.98 }],
      },
      buttonDisabled: {
         opacity: 0.6,
         backgroundColor: Colors[colorScheme].icon,
         shadowColor: "transparent",
         elevation: 0,
      },
      buttonText: {
         color: "#FFFFFF",
         fontSize: 16,
         fontWeight: "600",
      },
      footer: {
         flexDirection: "row",
         justifyContent: "center",
         marginTop: 32,
         paddingBottom: 10,
      },
      footerText: {
         color: Colors[colorScheme].icon,
         fontSize: 14,
      },
      linkText: {
         color: Colors.light.tint,
         fontSize: 14,
         fontWeight: "600",
      },
      errorText: {
         color: Colors.light.error,
         fontSize: 12,
         marginTop: -10,
         marginBottom: 10,
         paddingLeft: 15,
      },
   });

export default SignUpScreen;
