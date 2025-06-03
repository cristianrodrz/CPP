import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter, useSegments } from "expo-router";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { getStyles } from "@/constants/styles";

const tabs = [
   { label: "Summary", icon: "home-outline", iconFocused: "home", route: "/" },
   {
      label: "Browse",
      icon: "search-outline",
      iconFocused: "search",
      route: "",
   },
   { label: "Devices", icon: "devices", iconFocused: "devices", route: "" },
   { label: "Sharing", icon: "share", iconFocused: "share", route: "" },
   { label: "Profile", icon: "user", iconFocused: "user", route: "/profile" },
];

export default function Navigation() {
   const colorScheme = useColorScheme() ?? "light";
   const ACTIVE_COLOR = Colors[colorScheme].tabIconSelected;
   const router = useRouter();
   const segments = useSegments();
   const currentRoute = `/${segments[1] ?? ""}`.toLowerCase();
   const styles = getStyles(colorScheme);

   return (
      <View
         style={[
            styles.tabBar,
            {
               backgroundColor: Colors[colorScheme].background,
               borderTopColor: "#eee",
            },
         ]}
      >
         {tabs.map((tab) => {
            const focused = currentRoute === tab.route;
            const iconColor =
               colorScheme === "dark"
                  ? focused
                     ? Colors.light.tint
                     : "#fff"
                  : focused
                    ? ACTIVE_COLOR
                    : Colors.light.tint;

            let iconElement;
            if (tab.label === "Devices") {
               iconElement = (
                  <Ionicons
                     name={focused ? "person" : "person-outline"}
                     size={22}
                     color={iconColor}
                  />
               );
            } else if (tab.label === "Sharing") {
               iconElement = (
                  <Ionicons
                     name={focused ? "people" : "people-outline"}
                     size={22}
                     color={iconColor}
                  />
               );
            } else if (tab.label === "Profile") {
               iconElement = (
                  <Ionicons
                     name={focused ? "person-circle" : "person-circle-outline"}
                     size={24}
                     color={iconColor}
                  />
               );
            } else if (tab.label === "Summary") {
               iconElement = (
                  <Ionicons
                     name={focused ? "home" : "home-outline"}
                     size={22}
                     color={iconColor}
                  />
               );
            } else if (tab.label === "Browse") {
               iconElement = (
                  <Ionicons
                     name={focused ? "search" : "search-outline"}
                     size={22}
                     color={iconColor}
                  />
               );
            }

            return (
               <TouchableOpacity
                  key={tab.label}
                  style={styles.tab}
                  activeOpacity={0.7}
                  onPress={() => router.push(tab.route as any)}
               >
                  <View style={styles.iconLabelWrapper}>
                     {iconElement}
                     <Text
                        style={{
                           fontSize: 12,
                           color: iconColor,
                           fontWeight: focused ? "bold" : "500",
                           marginTop: 7,
                        }}
                     >
                        {tab.label}
                     </Text>
                  </View>
               </TouchableOpacity>
            );
         })}
      </View>
   );
}
