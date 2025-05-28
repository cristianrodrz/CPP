import React, { useState } from "react";
import {
   View,
   Text,
   Pressable,
   Image,
   Modal,
   TouchableOpacity,
} from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { getStyles } from "@/constants/styles";
import Octicons from "@expo/vector-icons/Octicons";
import AntDesign from "@expo/vector-icons/AntDesign";

const Header: React.FC = () => {
   const { signOut, user } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const router = useRouter();

   const [menuVisible, setMenuVisible] = useState(false);

   const handleLogout = async () => {
      await signOut();
      setMenuVisible(false);
   };

   const handleNavigateHome = () => {
      setMenuVisible(false);
      router.push("/" as const);
   };

   const handleNavigateChangePassword = () => {
      setMenuVisible(false);
      router.push("/change-password" as const);
   };

   const handleNavigateProfile = () => {
      setMenuVisible(false);
      router.push("/profile" as const);
   };

   return (
      <View style={styles.header}>
         <TouchableOpacity onPress={() => setMenuVisible(true)}>
            <Ionicons name="menu" size={28} color={Colors[colorScheme].text} />
         </TouchableOpacity>
         <Image
            source={
               colorScheme === "light"
                  ? require("@/assets/images/adaptit_logo_dark.png")
                  : require("@/assets/images/adaptit_logo_light.png")
            }
            style={styles.logo}
            resizeMode="contain"
         />

         {/* Menu Modal */}
         <Modal visible={menuVisible} transparent animationType="fade">
            <Pressable
               style={styles.modalOverlay}
               onPress={() => setMenuVisible(false)}
            >
               <Pressable
                  style={styles.menuContainer}
                  onPress={(e) => e.stopPropagation()}
               >
                  <Pressable
                     style={styles.menuItemRow}
                     onPress={handleNavigateHome}
                  >
                     <Octicons
                        name="home"
                        size={20}
                        style={[
                           styles.icon,
                           { color: Colors[colorScheme].text },
                        ]}
                     />
                     <Text
                        style={[
                           styles.menuItem,
                           { color: Colors[colorScheme].text },
                        ]}
                     >
                        Home
                     </Text>
                  </Pressable>

                  <Pressable
                     style={styles.menuItemRow}
                     onPress={handleNavigateChangePassword}
                  >
                     <MaterialIcons
                        name="password"
                        size={20}
                        style={[
                           styles.icon,
                           { color: Colors[colorScheme].text },
                        ]}
                     />
                     <Text
                        style={[
                           styles.menuItem,
                           { color: Colors[colorScheme].text },
                        ]}
                     >
                        Change Password
                     </Text>
                  </Pressable>

                  <View style={styles.spacer} />

                  <Pressable onPress={handleLogout} style={styles.menuItemRow}>
                     <AntDesign
                        name="logout"
                        size={20}
                        style={[styles.icon, { color: "red" }]}
                     />
                     <Text style={[styles.menuItem, { color: "red" }]}>
                        Logout
                     </Text>
                  </Pressable>

                  <Pressable
                     style={styles.profileSection}
                     onPress={handleNavigateProfile}
                  >
                     <View style={styles.profileIcon}>
                        <Text style={styles.profileInitials}>
                           {user?.name?.[0] ?? "U"}
                        </Text>
                     </View>
                     <View>
                        <Text
                           style={[
                              styles.profileName,
                              { color: Colors[colorScheme].text },
                           ]}
                        >
                           {user?.name ?? "User"}
                        </Text>
                        <Text
                           style={[
                              styles.profileEmail,
                              { color: Colors[colorScheme].icon },
                           ]}
                        >
                           {user?.email ?? "email@example.com"}
                        </Text>
                     </View>
                  </Pressable>
               </Pressable>
            </Pressable>
         </Modal>
      </View>
   );
};

export default Header;
