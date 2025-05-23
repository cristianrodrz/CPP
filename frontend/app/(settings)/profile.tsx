import React, { useState } from "react";
import {
   View,
   Text,
   TextInput,
   StyleSheet,
   SafeAreaView,
   ScrollView,
   Platform,
   KeyboardAvoidingView,
   Pressable,
} from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";

const Profile: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const { user } = useAuth();
   const styles = getStyles(colorScheme);
   const [name, setName] = useState(user?.name ?? "");
   const [email, setEmail] = useState(user?.email ?? "");
   const [profileImage, setProfileImage] = useState<string | null>(null);
   const router = useRouter();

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
                  <View style={styles.iconContainer}>
                     <View style={styles.profileCircle}>
                        <Text style={styles.profileInitials}>
                           {user?.name?.[0]?.toUpperCase() ?? "U"}
                        </Text>
                        <Pressable
                           onPress={() => {}}
                           style={styles.cameraButton}
                        >
                           <MaterialIcons
                              name="photo-camera"
                              size={18}
                              color="#fff"
                           />
                        </Pressable>
                     </View>
                  </View>

                  <View style={styles.inputGroup}>
                     <MaterialIcons
                        name="person"
                        size={20}
                        color={Colors[colorScheme].icon}
                        style={styles.inputIcon}
                     />
                     <TextInput
                        style={styles.input}
                        placeholder="Name"
                        placeholderTextColor={Colors[colorScheme].icon}
                        value={user?.name ?? "example"}
                        editable={false}
                        onChangeText={setName}
                     />
                  </View>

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
                        value={user?.email ?? "example@gmail.com"}
                        editable={false}
                        onChangeText={setEmail}
                     />
                  </View>

                  <Pressable
                     style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                     ]}
                     onPress={() => {
                        console.log("Update profile clicked");
                     }}
                  >
                     <Text style={styles.buttonText}>Update</Text>
                  </Pressable>
                  <Pressable
                     style={({ pressed }) => [
                        styles.cancelButton,
                        pressed && styles.cancelButtonPressed,
                     ]}
                     onPress={() => {
                        console.log("Cancel clicked");
                        setName(user?.name ?? "");
                        setEmail(user?.email ?? "");
                        router.push("/"); // Navigate to home
                     }}
                  >
                     <Text style={styles.cancelButtonText}>Cancel</Text>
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
         paddingTop: 60,
         paddingBottom: 20,
      },
      container: {
         paddingHorizontal: 24,
      },
      iconContainer: {
         alignItems: "center",
         marginBottom: 30,
      },
      profileCircle: {
         width: 100,
         height: 100,
         borderRadius: 50,
         backgroundColor: "#ddd",
         justifyContent: "center",
         alignItems: "center",
         position: "relative",
      },
      profileInitials: {
         fontSize: 40,
         fontWeight: "bold",
         color: "#333",
      },
      cameraButton: {
         position: "absolute",
         bottom: 0,
         right: 0,
         backgroundColor: Colors.light.tint,
         width: 28,
         height: 28,
         borderRadius: 14,
         justifyContent: "center",
         alignItems: "center",
         borderWidth: 2,
         borderColor: "#fff",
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
      buttonText: {
         color: "#FFFFFF",
         fontSize: 16,
         fontWeight: "600",
      },
      cancelButton: {
         backgroundColor: "#A9A9A9",
         paddingVertical: 16,
         borderRadius: 12,
         alignItems: "center",
         justifyContent: "center",
         minHeight: 52,
         shadowColor: "#000",
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.1,
         shadowRadius: 4,
         elevation: 3,
         marginTop: 12,
      },

      cancelButtonPressed: {
         opacity: 0.85,
         transform: [{ scale: 0.98 }],
      },

      cancelButtonText: {
         color: "#FFFFFF",
         fontSize: 16,
         fontWeight: "600",
      },
   });

export default Profile;
