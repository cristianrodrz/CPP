import React, { useState } from "react";
import {
   View,
   Text,
   TextInput,
   SafeAreaView,
   ScrollView,
   Platform,
   KeyboardAvoidingView,
   Pressable,
} from "react-native";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { getStyles } from "@/constants/styles";

const Profile: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const router = useRouter();
   const { user } = useAuth();

   const [name, setName] = useState(user?.name ?? "");
   const [email, setEmail] = useState(user?.email ?? "");
   const [profileImage, setProfileImage] = useState<string | null>(null);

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
               <View style={styles.formContainer}>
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
                        router.push("/");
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

export default Profile;
