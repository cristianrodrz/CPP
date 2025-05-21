import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
   Link,
   useLocalSearchParams,
   useNavigation,
   useRouter,
} from "expo-router";
import React, { Fragment, useState } from "react";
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
   Linking,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { apiService } from "@/service/api";

const ResetPasswordScreen: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const router = useRouter();
   const { token } = useLocalSearchParams<{ token?: string }>();

   const [newPassword, setNewPassword] = useState("");
   const [isLoading, setIsLoading] = useState(false);
   const [isPasswordReset, setIsPasswordReset] = useState(false);

   const [newPasswordError, setNewPasswordError] = useState<string | null>(
      null,
   );
   const [apiError, setApiError] = useState<string | null>(null);

   const validateForm = () => {
      let isValid = true;
      setApiError(null);

      if (!newPassword.trim()) {
         setNewPasswordError("Enter a new password");
         isValid = false;
      }

      return isValid;
   };

   const handleSubmit = async () => {
      if (!validateForm()) {
         return;
      }

      setIsLoading(true);
      setApiError(null);

      try {
         console.log(token);
         const response = await apiService.post<string>(
            "/reset-password",
            {
               newPassword,
            },
            token,
         );

         console.log(response);
         setIsPasswordReset(true);
      } catch (error) {
         if (error instanceof Error) {
            setApiError(error.message);
            Alert.alert("Server Error", error.message);
         } else {
            setApiError("An unexpected error occurred.");
            Alert.alert("Server Error", "An unexpected error occurred.");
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

                  {!isPasswordReset ? (
                     <Fragment>
                        {/* --- Header Text --- */}
                        <Text style={styles.title}>Reset your password</Text>
                        {apiError && (
                           <Text
                              style={[styles.errorText, styles.apiErrorText]}
                           >
                              {apiError}
                           </Text>
                        )}

                        <View style={styles.inputGroup}>
                           <TextInput
                              style={styles.input}
                              placeholder="New password"
                              placeholderTextColor={Colors[colorScheme].icon}
                              value={newPassword}
                              onChangeText={setNewPassword}
                              keyboardType="default"
                              secureTextEntry
                              autoComplete="password-new"
                              textContentType="newPassword"
                           />
                        </View>
                        {newPasswordError && (
                           <Text style={styles.errorText}>
                              {newPasswordError}
                           </Text>
                        )}

                        <Pressable
                           style={({ pressed }) => [
                              styles.button,
                              pressed && styles.buttonPressed,
                              isLoading && styles.buttonDisabled,
                           ]}
                           onPress={handleSubmit}
                           disabled={isLoading}
                        >
                           {isLoading ? (
                              <ActivityIndicator color={Colors.dark.text} />
                           ) : (
                              <Text style={styles.buttonText}>Reset</Text>
                           )}
                        </Pressable>
                     </Fragment>
                  ) : (
                     <Fragment>
                        <Text style={styles.title}>Password Changed</Text>
                        <Text style={styles.subtitle}>
                           Your password has been reset.
                        </Text>

                        <Pressable
                           style={({ pressed }) => [
                              styles.button,
                              pressed && styles.buttonPressed,
                           ]}
                           disabled={isLoading}
                           onPress={() => router.navigate("/(auth)/login")}
                        >
                           <Text style={styles.buttonText}>Back to login</Text>
                        </Pressable>
                     </Fragment>
                  )}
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

export default ResetPasswordScreen;
