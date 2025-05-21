import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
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
    Alert,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { apiService } from "@/service/api";
import ToastMessage from "@/components/ui/ToastMessage";

const ChangePasswordScreen: React.FC = () => {
    const { accessToken } = useAuth();
    const colorScheme = useColorScheme() ?? "light";
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [currentError, setCurrentError] = useState<string | null>(null);
    const [newError, setNewError] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);
    const [toastVisible, setToastVisible] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    const validateForm = () => {
        let valid = true;
        setCurrentError(null);
        setNewError(null);
        setApiError(null);
        setToastVisible(false);

        if (!currentPassword.trim()) {
            setToastMessage("Current password is required");
            setToastVisible(true);
            valid = false;
        }
        if (!newPassword.trim()) {
            setToastMessage("New password is required");
            setToastVisible(true);
            valid = false;
        } else if (newPassword.length < 6) {
            setToastMessage("New password must be at least 6 characters");
            setToastVisible(true);
            valid = false;
        }

        return valid;
    };

    const handleChange = async () => {
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            if (!accessToken) {
                setToastMessage("Authentication token is missing");
                setToastVisible(true);
                return;
            }
            await apiService.post(
                "/change-password",
                {
                    current_password: currentPassword,
                    new_password: newPassword,
                },
                accessToken,
            );
            setToastMessage("Password changed successfully");
            setToastVisible(true);
            setCurrentPassword("");
            setNewPassword("");
        } catch (error: any) {
            const message =
                error instanceof Error ? error.message : "Unexpected error";
            setApiError(message);
            setToastMessage("Failed to change password");
            setToastVisible(true);
            Alert.alert("Change Password Failed", message);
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
                        <Text style={styles.title}>Change Password</Text>
                        {apiError && (
                            <Text style={[styles.errorText, styles.apiErrorText]}>
                                {apiError}
                            </Text>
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
                                placeholder="Current Password"
                                placeholderTextColor={Colors[colorScheme].icon}
                                secureTextEntry={!showCurrentPassword}
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                textContentType="password"
                                autoComplete="password"
                            />
                            <Pressable
                                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                                style={styles.eyeButton}
                            >
                                <MaterialIcons
                                    name={showCurrentPassword ? "visibility-off" : "visibility"}
                                    size={20}
                                    color={Colors[colorScheme].icon}
                                />
                            </Pressable>
                        </View>
                        {currentError && (
                            <Text style={styles.errorText}>{currentError}</Text>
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
                                placeholder="New Password"
                                placeholderTextColor={Colors[colorScheme].icon}
                                secureTextEntry={!showNewPassword}
                                value={newPassword}
                                onChangeText={setNewPassword}
                                textContentType="newPassword"
                                autoComplete="password-new"
                            />
                            <Pressable
                                onPress={() => setShowNewPassword(!showNewPassword)}
                                style={styles.eyeButton}
                            >
                                <MaterialIcons
                                    name={showNewPassword ? "visibility-off" : "visibility"}
                                    size={20}
                                    color={Colors[colorScheme].icon}
                                />
                            </Pressable>
                        </View>
                        {newError && <Text style={styles.errorText}>{newError}</Text>}

                        <Pressable
                            style={({ pressed }) => [
                                styles.button,
                                pressed && styles.buttonPressed,
                                isLoading && styles.buttonDisabled,
                            ]}
                            onPress={handleChange}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={Colors.dark.text} />
                            ) : (
                                <Text style={styles.buttonText}>Submit</Text>
                            )}
                        </Pressable>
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
        title: {
            fontSize: 26,
            fontWeight: "700",
            color: Colors[colorScheme].text,
            textAlign: "center",
            marginBottom: 24,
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
            opacity: 1,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
            marginTop: 10,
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
        successText: {
            color: "green",
            fontSize: 14,
            textAlign: "center",
            marginBottom: 15,
        },
    });

export default ChangePasswordScreen;