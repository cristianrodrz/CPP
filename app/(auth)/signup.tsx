import React, { useState } from "react";
import { Link, useRouter } from "expo-router";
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
   Modal,
   TouchableOpacity,
   StyleSheet,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { apiService } from "@/service/api";
import { SignUpRequest, BackendUser } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";
import ToastMessage from "@/components/ui/ToastMessage";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { getStyles } from "@/constants/styles";

type Strength = "weak" | "medium" | "strong" | "";
type Gender = "MALE" | "FEMALE" | "OTHER";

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

const genderOptions = [
   { label: "Male", value: "MALE" },
   { label: "Female", value: "FEMALE" },
   { label: "Other", value: "OTHER" },
];

const SignUpScreen: React.FC = () => {
   const { processSignupSuccess } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const passwordStyles = getPasswordStyles(colorScheme);
   const styles = getStyles(colorScheme);
   const modalStyles = getModalStyles(colorScheme);
   const router = useRouter();

   const [email, setEmail] = useState("");
   const [password, setPassword] = useState("");
   const [confirmPassword, setConfirmPassword] = useState("");
   const [firstName, setFirstName] = useState("");
   const [lastName, setLastName] = useState("");
   const [dob, setDob] = useState("");
   const [gender, setGender] = useState("");

   const [firstNameError, setFirstNameError] = useState<string | null>(null);
   const [lastNameError, setLastNameError] = useState<string | null>(null);
   const [dobError, setDobError] = useState<string | null>(null);
   const [genderError, setGenderError] = useState<string | null>(null);

   const [emailError, setEmailError] = useState<string | null>(null);
   const [passwordError, setPasswordError] = useState<string | null>(null);
   const [confirmPasswordError, setConfirmPasswordError] = useState<
      string | null
   >(null);

   const [passwordStrength, setPasswordStrength] = useState<Strength>("");

   const [isLoading, setIsLoading] = useState(false);
   const [toastVisible, setToastVisible] = useState(false);
   const [toastMessage, setToastMessage] = useState("");
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

   const [showGenderModal, setShowGenderModal] = useState(false);

   const validateSignUpForm = (): boolean => {
      let valid = true;
      setEmailError(null);
      setPasswordError(null);
      setConfirmPasswordError(null);
      setFirstNameError(null);
      setLastNameError(null);
      setDobError(null);
      setGenderError(null);

      if (!firstName.trim()) {
         setFirstNameError("First name is required");
         valid = false;
      }
      if (!lastName.trim()) {
         setLastNameError("Last name is required");
         valid = false;
      }
      if (!email.trim()) {
         setEmailError("Email is required");
         valid = false;
      } else if (
         !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email.trim())
      ) {
         setEmailError("Invalid email address");
         valid = false;
      }
      if (!password.trim()) {
         setPasswordError("Password is required");
         valid = false;
      } else if (password.length < 8) {
         setPasswordError("Password must have at least 8 characters");
         valid = false;
      }
      if (!confirmPassword.trim()) {
         setConfirmPasswordError("Please confirm your password");
         valid = false;
      } else if (password !== confirmPassword) {
         setConfirmPasswordError("Passwords do not match");
         valid = false;
      }
      if (!dob.trim()) {
         setDobError("Date of birth is required");
         valid = false;
      } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dob.trim())) {
         setDobError("Invalid date format (YYYY-MM-DD)");
         valid = false;
      }
      if (!gender.trim()) {
         setGenderError("Gender is required");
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
            {
               firstName,
               lastName,
               email,
               password,
               dob,
               gender: gender as Gender,
            },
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

   const handleGenderSelect = (value: string) => {
      setGender(value);
      setShowGenderModal(false);
      setGenderError(null);
   };

   const strengthColors = {
      weak: Colors.light.error,
      medium: "#f0ad4e",
      strong: "#5cb85c",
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
               <View style={styles.formContainer}>
                  <View style={styles.logoContainer}>
                     <Image
                        source={require("@/assets/images/adaptit_logo_dark.png")}
                        style={styles.logo}
                     />
                  </View>
                  <Text style={styles.title}>Create an account</Text>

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

                  <View
                     style={[
                        styles.inputGroup,
                        firstNameError && {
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
                        placeholder="First Name"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={firstName}
                        onChangeText={setFirstName}
                        autoComplete="given-name"
                     />
                  </View>
                  {firstNameError && (
                     <Text style={styles.errorText}>{firstNameError}</Text>
                  )}

                  <View
                     style={[
                        styles.inputGroup,
                        lastNameError && {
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
                        placeholder="Last Name"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={lastName}
                        onChangeText={setLastName}
                        autoComplete="family-name"
                     />
                  </View>
                  {lastNameError && (
                     <Text style={styles.errorText}>{lastNameError}</Text>
                  )}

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
                     <View style={passwordStyles.strengthWrapper}>
                        <View style={passwordStyles.strengthTrack}>
                           <View
                              style={[
                                 passwordStyles.strengthFill,
                                 {
                                    backgroundColor:
                                       strengthColors[passwordStrength],
                                    width: strengthWidths[passwordStrength],
                                 },
                              ]}
                           />
                        </View>
                        <Text style={passwordStyles.strengthLabel}>
                           {passwordStrength.charAt(0).toUpperCase() +
                              passwordStrength.slice(1)}
                        </Text>
                     </View>
                  )}
                  {passwordError && (
                     <Text style={styles.errorText}>{passwordError}</Text>
                  )}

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

                  <View
                     style={[
                        styles.inputGroup,
                        dobError && {
                           borderColor: Colors.light.error,
                           borderWidth: 1.2,
                        },
                     ]}
                  >
                     <MaterialIcons
                        name="calendar-today"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={dob}
                        onChangeText={setDob}
                        keyboardType="numbers-and-punctuation"
                        autoCapitalize="none"
                        autoCorrect={false}
                        maxLength={10}
                     />
                  </View>
                  {dobError && <Text style={styles.errorText}>{dobError}</Text>}

                  <View
                     style={[
                        styles.inputGroup,
                        genderError && {
                           borderColor: Colors.light.error,
                           borderWidth: 1.2,
                        },
                     ]}
                  >
                     <MaterialIcons
                        name="wc"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <Pressable
                        style={[styles.input, { justifyContent: "center" }]}
                        onPress={() => setShowGenderModal(true)}
                     >
                        <Text
                           style={{
                              color: gender
                                 ? Colors[colorScheme].text
                                 : Colors[colorScheme].icon,
                              fontSize: 16,
                           }}
                        >
                           {gender
                              ? genderOptions.find(
                                   (opt) => opt.value === gender,
                                )?.label
                              : "Select Gender"}
                        </Text>
                     </Pressable>
                     <Pressable
                        onPress={() => setShowGenderModal(true)}
                        style={{ marginLeft: 8 }}
                     >
                        <MaterialIcons
                           name="arrow-drop-down"
                           size={24}
                           color={Colors[colorScheme].icon}
                        />
                     </Pressable>
                  </View>
                  {genderError && (
                     <Text style={styles.errorText}>{genderError}</Text>
                  )}

                  <Modal
                     visible={showGenderModal}
                     transparent
                     animationType="slide"
                     onRequestClose={() => setShowGenderModal(false)}
                  >
                     <TouchableOpacity
                        style={modalStyles.overlay}
                        activeOpacity={1}
                        onPressOut={() => setShowGenderModal(false)}
                     >
                        <View style={modalStyles.modalContainer}>
                           <Text style={modalStyles.modalTitle}>
                              Select Gender
                           </Text>
                           {genderOptions.map((opt) => (
                              <TouchableOpacity
                                 key={opt.value}
                                 style={modalStyles.option}
                                 onPress={() => handleGenderSelect(opt.value)}
                              >
                                 <Text
                                    style={[
                                       modalStyles.optionText,
                                       {
                                          color:
                                             gender === opt.value
                                                ? Colors[colorScheme].tint
                                                : Colors[colorScheme].text,
                                          fontWeight:
                                             gender === opt.value
                                                ? "bold"
                                                : "normal",
                                       },
                                    ]}
                                 >
                                    {opt.label}
                                 </Text>
                                 {gender === opt.value && (
                                    <MaterialIcons
                                       name="check"
                                       size={20}
                                       color={Colors[colorScheme].tint}
                                       style={{ marginLeft: 10 }}
                                    />
                                 )}
                              </TouchableOpacity>
                           ))}
                        </View>
                     </TouchableOpacity>
                  </Modal>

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

const getPasswordStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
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
         transitionDuration: "300ms",
      },
      strengthLabel: {
         marginTop: 4,
         fontSize: 12,
         color: "#888",
      },
   });

const getModalStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      overlay: {
         flex: 1,
         backgroundColor: "rgba(0,0,0,0.5)",
         justifyContent: "center",
         alignItems: "center",
      },
      modalContainer: {
         backgroundColor: Colors[colorScheme].background,
         borderRadius: 12,
         padding: 20,
         width: "85%",
         maxWidth: 300,
         alignItems: "center",
         shadowColor: "#000",
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.25,
         shadowRadius: 4,
         elevation: 5,
      },
      modalTitle: {
         fontSize: 18,
         fontWeight: "600",
         color: Colors[colorScheme].text,
         marginBottom: 15,
      },
      option: {
         flexDirection: "row",
         alignItems: "center",
         justifyContent: "space-between",
         paddingVertical: 12,
         paddingHorizontal: 10,
         width: "100%",
         borderRadius: 8,
      },
      optionText: {
         fontSize: 16,
      },
   });

export default SignUpScreen;
