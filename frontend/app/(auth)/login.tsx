import { Colors } from "@/constants/Colors";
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
import { LoginResponse } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";
import ToastMessage from "@/components/ui/ToastMessage";

const LoginScreen: React.FC = () => {

    const { signIn } = useAuth();
    const colorScheme = useColorScheme() ?? "light";
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [emailError, setEmailError] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const [toastVisible, setToastVisible] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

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
                                source={
                                    colorScheme === "light"
                                        ? require("@/assets/images/adaptit_logo_dark.png")
                                        : require("@/assets/images/adaptit_logo_light.png")
                                }
                                style={styles.logo}
                            />
                        </View>

                        {/* --- Header Text --- */}
                        <Text style={styles.title}>Welcome Back</Text>
                        {apiError && (
                            <Text style={[styles.errorText, styles.apiErrorText]}>
                                {apiError}
                            </Text>
                        )}
                        {/* --- Email Input --- */}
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

                        {/* --- Password Input --- */}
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
                                secureTextEntry
                                autoComplete="current-password"
                                textContentType="password"
                            />
                        </View>
                        {passwordError && (
                            <Text style={styles.errorText}>{passwordError}</Text>
                        )}

                        {/* --- Forgot Password Link --- */}
                        <Pressable style={styles.forgotPasswordContainer}>
                            <Text style={styles.forgotPasswordText}>
                                Forgot Password?
                            </Text>
                        </Pressable>

                        {/* --- Login Button --- */}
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

                        {/* --- Footer Link --- */}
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
        subtitle: {
            fontSize: 16,
            color: Colors[colorScheme].icon,
            textAlign: "center",
            marginBottom: 40,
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
        forgotPasswordContainer: {
            alignSelf: "flex-end",
            marginBottom: 24,
        },
        forgotPasswordText: {
            fontSize: 14,
            color: Colors.light.tint,
            fontWeight: "500",
        },
        button: {
            backgroundColor: Colors.light.tint,
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            minHeight: 52,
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
        apiErrorText: {
            textAlign: "center",
            fontWeight: "bold",
            marginBottom: 15,
        },
    });
=======
  const { signIn } = useAuth();

  const colorScheme = useColorScheme() ?? "light";
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const validateLoginForm = () => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);
    setApiError(null);

    if (!email.trim) {
      setEmailError("Email is required");
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Email is invalid");
      isValid = false;
    }
    if (!password.trim()) {
      setPasswordError("Password is required");
      isValid = false;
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
      // Pass the entire response object (access_token, refresh_token)
      await signIn(response);
    } catch (error) {
      if (error instanceof Error) {
        setApiError(error.message);
        Alert.alert("Login Failed", error.message);
      } else {
        setApiError("An unexpected error occurred during login.");
        Alert.alert("Login Failed", "An unexpected error occurred.");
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

            {/* --- Header Text --- */}
            <Text style={styles.title}>Welcome Back</Text>
            {apiError && (
              <Text style={[styles.errorText, styles.apiErrorText]}>
                {apiError}
              </Text>
            )}
            {/* --- Email Input --- */}
            <View style={styles.inputGroup}>
              {/* Icon for email input */}
              <MaterialIcons
                name="email"
                size={20}
                color={Colors[colorScheme].icon}
                style={styles.inputIcon}
              />
              {/* TextInput for email */}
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
            {emailError && <Text style={styles.errorText}>{emailError}</Text>}

            {/* --- Password Input --- */}
            <View style={styles.inputGroup}>
              {/* Icon for password input */}
              <MaterialIcons
                name="lock"
                size={20}
                color={Colors[colorScheme].icon}
                style={styles.inputIcon}
              />
              {/* TextInput for password */}
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={Colors[colorScheme].icon}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="current-password"
                textContentType="password"
              />
            </View>
            {passwordError && (
              <Text style={styles.errorText}>{passwordError}</Text>
            )}

            {/* --- Forgot Password Link --- */}
            <Link href="/(auth)/forgot-password" asChild replace>
              <Pressable style={styles.forgotPasswordContainer}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </Pressable>
            </Link>

            {/* --- Login Button --- */}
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

            {/* --- Footer Link --- */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Do not have an account? </Text>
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
    subtitle: {
      fontSize: 16,
      color: Colors[colorScheme].icon,
      textAlign: "center",
      marginBottom: 40,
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
    forgotPasswordContainer: {
      alignSelf: "flex-end",
      marginBottom: 24,
    },
    forgotPasswordText: {
      fontSize: 14,
      color: Colors.light.tint,
      fontWeight: "500",
    },
    button: {
      backgroundColor: Colors.light.tint,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      minHeight: 52,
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
    apiErrorText: {
      textAlign: "center",
      fontWeight: "bold",
      marginBottom: 15,
    },
  });

export default LoginScreen;