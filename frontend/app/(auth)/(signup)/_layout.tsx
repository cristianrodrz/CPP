// import React, { useState } from "react";
// import { Link, Slot, useRouter } from "expo-router";
// import {
//    View,
//    Text,
//    TextInput,
//    SafeAreaView,
//    KeyboardAvoidingView,
//    Platform,
//    Pressable,
//    ActivityIndicator,
//    ScrollView,
//    Image,
//    TouchableOpacity,
//    StyleSheet,
// } from "react-native";
// import MaterialIcons from "@expo/vector-icons/MaterialIcons";
// import { Feather } from "@expo/vector-icons";

// import { apiService } from "@/service/api";
// import { SignUpRequest, BackendUser } from "@/types/auth";
// import { useAuth } from "@/context/AuthContext";
// import ToastMessage from "@/components/ui/ToastMessage";
// import { getCommonStyles } from "@/constants/styles";
// import AppModal from "@/components/ui/AppModal";
// import { ThemeColors, useTheme } from "@/context/ThemeContext";
// import { FormProvider } from "@/context/FormContext";

// const SignUpScreen: React.FC = () => {
//    const { colors } = useTheme();
//    const commonStyles = getCommonStyles(colors);

//    return (
//       <SafeAreaView style={commonStyles.safeArea}>
//          <KeyboardAvoidingView
//             behavior={Platform.OS === "ios" ? "padding" : "height"}
//             style={commonStyles.keyboardAvoidingView}
//          >
//             <ScrollView
//                contentContainerStyle={commonStyles.scrollViewContent}
//                keyboardShouldPersistTaps="handled"
//             >
//                <FormProvider>
//                   <Slot />
//                </FormProvider>
//             </ScrollView>
//          </KeyboardAvoidingView>
//       </SafeAreaView>
//    );
// };

// const getStyles = (colors: ThemeColors) =>
//    StyleSheet.create({
//       strengthWrapper: {
//          marginTop: 4,
//          marginBottom: 10,
//          paddingHorizontal: 12,
//       },
//       strengthTrack: {
//          width: "100%",
//          height: 6,
//          borderRadius: 4,
//          backgroundColor: "#ddd",
//          overflow: "hidden",
//       },
//       strengthFill: {
//          height: "100%",
//          borderRadius: 4,
//          width: "0%",
//       },
//       strengthLabel: {
//          marginTop: 4,
//          fontSize: 12,
//          color: "#888",
//       },
//    });

// export default SignUpScreen;
