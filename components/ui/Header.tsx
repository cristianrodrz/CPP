import React, { useState } from "react";
import {
   StyleSheet,
   View,
   Text,
   Pressable,
   Image,
   Modal,
   TouchableOpacity,
   Dimensions,
} from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { Colors } from "@/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Octicons from "@expo/vector-icons/Octicons";
import AntDesign from "@expo/vector-icons/AntDesign";

const Header: React.FC = () => {
   const { signOut, user } = useAuth();
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);
   const [menuVisible, setMenuVisible] = useState(false);
   const router = useRouter();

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

const getStyles = (colorScheme: "light" | "dark") => {
   const { height } = Dimensions.get("window");
   return StyleSheet.create({
      header: {
         flexDirection: "row",
         justifyContent: "space-between",
         alignItems: "center",
         paddingVertical: 15,
         paddingHorizontal: 20,
         backgroundColor: Colors[colorScheme].background,
      },
      logo: {
         width: 80,
         height: 80,
      },
      modalOverlay: {
         flex: 1,
         flexDirection: "row",
         backgroundColor: "rgba(0,0,0,0.3)",
      },
      menuContainer: {
         height: height,
         width: 280,
         backgroundColor: Colors[colorScheme].background,
         padding: 20,
         paddingTop: 90,
         borderTopRightRadius: 20,
         borderBottomRightRadius: 20,
         shadowColor: "#000",
         shadowOffset: { width: 0, height: 2 },
         shadowOpacity: 0.2,
         shadowRadius: 5,
         elevation: 5,
         justifyContent: "space-between",
         paddingBottom: 60,
      },
      menuItemRow: {
         flexDirection: "row",
         alignItems: "center",
         paddingVertical: 15,
      },
      icon: {
         marginRight: 12,
      },
      menuItem: {
         fontSize: 16,
      },
      spacer: {
         flex: 1,
      },
      profileSection: {
         borderTopWidth: 1,
         borderTopColor: "#ddd",
         paddingTop: 16,
         flexDirection: "row",
         alignItems: "center",
         gap: 12,
      },
      profileIcon: {
         width: 40,
         height: 40,
         borderRadius: 20,
         backgroundColor: "#eee",
         justifyContent: "center",
         alignItems: "center",
      },
      profileInitials: {
         fontWeight: "bold",
         color: "#333",
      },
      profileName: {
         fontWeight: "600",
         fontSize: 14,
      },
      profileEmail: {
         fontSize: 12,
      },
   });
};

export default Header;
