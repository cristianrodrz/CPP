import React from "react";
import { View, Text, Pressable, SafeAreaView } from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "expo-router";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Ionicons from "@expo/vector-icons/Ionicons";
import { getStyles } from "@/constants/styles";

const Profile: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const router = useRouter();
   const { user, signOut } = useAuth();

   return (
      <SafeAreaView style={styles.safeArea}>
         <View style={styles.avatarContainer}>
            <View style={styles.profileCircle}>
               <Text style={styles.profileInitials}>
                  {user?.firstName?.[0]?.toUpperCase() ?? "U"}
               </Text>
               <Pressable
                  onPress={() => {
                     console.log("Change profile picture");
                  }}
                  style={styles.cameraButton}
               >
                  <MaterialIcons name="photo-camera" size={18} color="#fff" />
               </Pressable>
            </View>
            <Text style={styles.profileName}>{user?.firstName ?? "User"}</Text>
         </View>

         <View style={styles.card}>
            <Pressable
               style={styles.row}
               onPress={() => router.push("/user-details")}
            >
               <View style={styles.iconLeft}>
                  <Ionicons
                     name="person-circle-outline"
                     size={28}
                     color={Colors[colorScheme].tint}
                  />
               </View>
               <Text style={styles.rowTitle}>User Details</Text>
               <MaterialIcons
                  name="keyboard-arrow-right"
                  size={28}
                  color={Colors[colorScheme].icon}
                  style={styles.arrowRight}
               />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
               style={styles.row}
               onPress={() => router.push("/change-password")}
            >
               <View style={styles.iconLeft}>
                  <Ionicons
                     name="key"
                     size={26}
                     color={Colors[colorScheme].tint}
                  />
               </View>
               <Text style={styles.rowTitle}>Change Password</Text>
               <MaterialIcons
                  name="keyboard-arrow-right"
                  size={28}
                  color={Colors[colorScheme].icon}
                  style={styles.arrowRightFar}
               />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
               style={styles.logoutRow}
               onPress={async () => {
                  await signOut();
               }}
            >
               <View style={styles.iconLeft}>
                  <MaterialIcons name="logout" size={26} color="#e74c3c" />
               </View>
               <Text style={styles.logoutText}>Logout</Text>
               <MaterialIcons
                  name="keyboard-arrow-right"
                  size={28}
                  color="#e74c3c"
                  style={styles.arrowRightFar}
               />
            </Pressable>
         </View>
      </SafeAreaView>
   );
};

export default Profile;
