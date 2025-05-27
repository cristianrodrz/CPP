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
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { apiService } from "@/service/api";
import { SignUpRequest, BackendUser } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";
import ToastMessage from "@/components/ui/ToastMessage";

type Strength = "weak" | "medium" | "strong" | "";

const calculatePasswordStrength = (pw: string): Strength => {
   if (
      pw.length >= 8 &&
      /[A-Z]/.test(pw) &&
      /\d/.test(pw) &&
      /[!@#$%^&*]/.test(pw)
   ) {
      return "strong";
   } else if (pw.length >= 6 && /\d/.test(pw) && /[A-Za-z]/.test(pw)) {
      return "medium";
   } else if (pw.length > 0) {
      return "weak";
   }
   return "";
};

const SignUpScreen: React.FC = () => {
   const { processSignupSuccess } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const router = useRouter();

   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [name, setName] = useState("");

   const [emailError, setEmailError] = useState<string | null>(null);
   const [passwordError, setPasswordError] = useState<string | null>(null);
   const [confirmPasswordError, setConfirmPasswordError] = useState<
      string | null
   >(null);
   const [nameError, setNameError] = useState<string | null>(null);

   const [passwordStrength, setPasswordStrength] = useState<Strength>("");

   const [isLoading, setIsLoading] = useState(false);
   const [toastVisible, setToastVisible] = useState(false);
   const [toastMessage, setToastMessage] = useState("");
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

   const validateSignUpForm = (): boolean => {
      let valid = true;
      // reset
      setEmailError(null);
      setPasswordError(null);
      setConfirmPasswordError(null);
      setNameError(null);

      // Email
      if (!email.trim()) {
         setEmailError("Email is required");
         valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
         setEmailError("Invalid email format");
         valid = false;
      }

      // Password
      if (!password.trim()) {
         setPasswordError("Password is required");
         valid = false;
      } else if (passwordStrength === "weak" || passwordStrength === "") {
         setPasswordError("Password strength must be medium or strong");
         valid = false;
      }

      // Confirm Password
      if (!confirmPassword.trim()) {
         setConfirmPasswordError("Please confirm your password");
         valid = false;
      } else if (password !== confirmPassword) {
         setConfirmPasswordError("Passwords do not match");
         valid = false;
      }

      // Name
      if (!name.trim()) {
         setNameError("Name is required");
         valid = false;
      }

      return valid;
   };

   const handleSignup = async () => {
      if (!validateSignUpForm()) return;

      setIsLoading(true);
      setToastVisible(false);

      try {
         const userData = await apiService.post<BackendUser, SignUpRequest>(
            "/users/registration",
            { email, password, name },
         );
         processSignupSuccess(userData);
         router.replace("/(auth)/login");
      } catch (err) {
         const msg = err instanceof Error ? err.message.toLowerCase() : "";
         if (msg.includes("already in use") || msg.includes("duplicate")) {
            setToastMessage("Account already exists");
         } else {
            setToastMessage("Signup failed. Please try again later.");
         }
         setToastVisible(true);
      } finally {
         setIsLoading(false);
      }
   };

   const onPasswordChange = (text: string) => {
      setPassword(text);
      setPasswordStrength(calculatePasswordStrength(text));
   };

   const styles = getStyles(colorScheme);

   // strength‐bar colors & widths
   const strengthColors = {
      weak: Colors.light.error,
      medium: "#f0ad4e", // amber
      strong: "#5cb85c", // green
   } as const;
   const strengthWidths = {
      weak: "33%",
      medium: "66%",
      strong: "100%",
   } as const;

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

                  {/* Email */}
                  <View
                     style={[
                        styles.inputGroup,
                        emailError && {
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

                  {/* Password */}
                  <View
                     style={[
                        styles.inputGroup,
                        passwordError && {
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
                        value={password}
                        onChangeText={onPasswordChange}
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
                  {passwordStrength !== "" && (
                     <View style={styles.strengthWrapper}>
                        <View style={styles.strengthTrack}>
                           <View
                              style={[
                                 styles.strengthFill,
                                 {
                                    backgroundColor:
                                       strengthColors[passwordStrength],
                                    width: strengthWidths[passwordStrength],
                                 },
                              ]}
                           />
                        </View>
                        <Text style={styles.strengthLabel}>
                           {passwordStrength.charAt(0).toUpperCase() +
                              passwordStrength.slice(1)}
                        </Text>
                     </View>
                  )}

                  {passwordError && (
                     <Text style={styles.errorText}>{passwordError}</Text>
                  )}

                  {/* Confirm Password */}
                  <View
                     style={[
                        styles.inputGroup,
                        confirmPasswordError && {
                           borderColor: Colors.light.error,
                           borderWidth: 1.2,
                        },
                     ]}
                  >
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

                  {/* Full Name */}
                  <View
                     style={[
                        styles.inputGroup,
                        nameError && {
                           borderColor: Colors.light.error,
                           borderWidth: 1.2,
                        },
                     ]}
                  >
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
         marginBottom: 6,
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
      strengthBarContainer: {
         flexDirection: "row",
         alignItems: "center",
         marginBottom: 6,
         marginLeft: 12,
      },
      strengthBar: {
         height: 6,
         borderRadius: 4,
         backgroundColor: "#eee",
      },
      strengthWrapper: {
         marginTop: 4,
         marginBottom: 10,
         paddingHorizontal: 12,
      },
      strengthTrack: {
         width: "100%",
         height: 6,
         borderRadius: 4,
         backgroundColor: "#ddd",
         overflow: "hidden",
      },
      strengthFill: {
         height: "100%",
         borderRadius: 4,
         width: "0%",
         transitionDuration: "300ms", // won't apply in RN directly
      },
      strengthLabel: {
         marginTop: 4,
         fontSize: 12,
         color: "#888",
      },
      button: {
         backgroundColor: Colors.light.tint,
         paddingVertical: 16,
         borderRadius: 12,
         alignItems: "center",
         justifyContent: "center",
         minHeight: 52,
         marginTop: 24,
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
         marginLeft: 12,
         marginBottom: 12,
      },
   });

export default SignUpScreen;
