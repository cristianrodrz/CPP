/* eslint-disable react-hooks/rules-of-hooks */
import React, { useMemo, useCallback } from "react";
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
   {
      label: "Devices",
      icon: "devices",
      iconFocused: "devices",
      route: "/devices",
   },
   { label: "Sharing", icon: "share", iconFocused: "share", route: "" },
   { label: "Profile", icon: "user", iconFocused: "user", route: "/profile" },
];

const TabItem = React.memo(
   ({
      tab,
      focused,
      iconColor,
      onPress,
      styles,
   }: {
      tab: (typeof tabs)[0];
      focused: boolean;
      iconColor: string;
      onPress: () => void;
      styles: any;
   }) => {
      const iconElement = useMemo(() => {
         if (tab.label === "Devices") {
            return (
               <Ionicons
                  name={focused ? "phone-portrait" : "phone-portrait-outline"}
                  size={22}
                  color={iconColor}
               />
            );
         } else if (tab.label === "Sharing") {
            return (
               <Ionicons
                  name={focused ? "people" : "people-outline"}
                  size={22}
                  color={iconColor}
               />
            );
         } else if (tab.label === "Profile") {
            return (
               <Ionicons
                  name={focused ? "person-circle" : "person-circle-outline"}
                  size={24}
                  color={iconColor}
               />
            );
         } else if (tab.label === "Summary") {
            return (
               <Ionicons
                  name={focused ? "home" : "home-outline"}
                  size={22}
                  color={iconColor}
               />
            );
         } else if (tab.label === "Browse") {
            return (
               <Ionicons
                  name={focused ? "search" : "search-outline"}
                  size={22}
                  color={iconColor}
               />
            );
         }
         return null;
      }, [tab.label, focused, iconColor]);

      const textStyle = useMemo(
         () => ({
            fontSize: 12,
            color: iconColor,
            fontWeight: (focused ? "bold" : "500") as "bold" | "500",
            marginTop: 7,
         }),
         [iconColor, focused],
      );

      return (
         <TouchableOpacity
            key={tab.label}
            style={styles.tab}
            activeOpacity={0.7}
            onPress={onPress}
         >
            <View style={styles.iconLabelWrapper}>
               {iconElement}
               <Text style={textStyle}>{tab.label}</Text>
            </View>
         </TouchableOpacity>
      );
   },
);

TabItem.displayName = "TabItem";

export default function Navigation() {
   const colorScheme = useColorScheme() ?? "light";
   const router = useRouter();
   const segments = useSegments();

   const currentRoute = useMemo(
      () => `/${segments[1] ?? ""}`.toLowerCase(),
      [segments],
   );

   const styles = useMemo(() => getStyles(colorScheme), [colorScheme]);

   const colors = useMemo(
      () => ({
         ACTIVE_COLOR: Colors[colorScheme].tabIconSelected,
         backgroundColor: Colors[colorScheme].background,
      }),
      [colorScheme],
   );

   const handleTabPress = useCallback(
      (route: string) => {
         router.push(route as any);
      },
      [router],
   );

   const tabBarStyle = useMemo(
      () => [
         styles.tabBar,
         {
            backgroundColor: colors.backgroundColor,
            borderTopColor: "transparent",
         },
      ],
      [styles.tabBar, colors.backgroundColor],
   );

   return (
      <View style={tabBarStyle}>
         {tabs.map((tab) => {
            const focused = currentRoute === tab.route;
            const iconColor = useMemo(
               () =>
                  colorScheme === "dark"
                     ? focused
                        ? Colors.light.tint
                        : "#fff"
                     : focused
                       ? colors.ACTIVE_COLOR
                       : Colors.light.tint,
               [colorScheme, focused, colors.ACTIVE_COLOR],
            );

            return (
               <TabItem
                  key={tab.label}
                  tab={tab}
                  focused={focused}
                  iconColor={iconColor}
                  onPress={() => handleTabPress(tab.route)}
                  styles={styles}
               />
            );
         })}
      </View>
   );
}
