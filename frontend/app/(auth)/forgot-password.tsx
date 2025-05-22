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
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Colors } from "@/constants/colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService } from "@/service/api";
import { useRouter } from "expo-router";
import { getStyles } from "@/constants/styles";
import { getTypography } from "@/constants/typography";

const ForgotPasswordScreen: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const router = useRouter();

   const [email, setEmail] = useState("");
   const [isResetSuccess, setIsResetSuccess] = useState(false);
   const [isLoading, setIsLoading] = useState(false);

   const [emailError, setEmailError] = useState<string | null>(null);
   const [apiError, setApiError] = useState<string | null>(null);

   const validateForm = () => {
      let isValid = true;
      setApiError(null);

      if (!email.trim) {
         setEmailError("Email is required");
         isValid = false;
      } else if (!/\S+@\S+\.\S+/.test(email)) {
         setEmailError("Email is invalid");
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
         const response = await apiService.post<string>("/forgot-password", {
            email,
         });

         console.log("A request to reset the password was sent successfully.");
         setIsResetSuccess(true);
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
   const typography = getTypography(colorScheme);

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
                  <Text style={styles.title}>Reset your password</Text>
                  {apiError && (
                     <Text style={[styles.errorText, styles.apiErrorText]}>
                        {apiError}
                     </Text>
                  )}

                  {isResetSuccess ? (
                     <Fragment>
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
                              <Text style={styles.buttonText}>Next</Text>
                           )}
                        </Pressable>
                     </Fragment>
                  ) : (
                     <Fragment>
                        <Text style={typography.subtitle}>
                           A link to reset your password was sent to your email.
                        </Text>

                        <Pressable
                           style={({ pressed }) => [
                              styles.button,
                              pressed && styles.buttonPressed,
                              isLoading && styles.buttonDisabled,
                           ]}
                           onPress={() => router.navigate("/(auth)/login")}
                           disabled={isLoading}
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

export default ForgotPasswordScreen;
