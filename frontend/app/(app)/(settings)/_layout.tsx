import { Slot } from "expo-router";
import { View, StyleSheet, useColorScheme } from "react-native";

import { Colors } from "@/constants/colors";

export default function SettingsLayout() {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   return (
      <View style={styles.container}>
         <Slot />
      </View>
   );
}

// TODO: Are these styles unique?
const getStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      container: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
      },
   });
