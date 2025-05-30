import { Slot } from "expo-router";
import { View, StyleSheet } from "react-native";

import Header from "@/components/ui/Header";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import Navigation from "@/components/ui/Navigation";

export default function AppLayout() {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   return (
      <View style={styles.container}>
         <Header />
         <View style={styles.content}>
            <Slot />
         </View>
         <Navigation />
      </View>
   );
}

const getStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      container: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
         paddingTop: 50,
      },
      content: {
         flex: 1,
      },
   });
