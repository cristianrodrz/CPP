import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, StyleSheet } from "react-native";

import Header from "@/components/ui/Header";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";

export default function AppLayout() {
   const colorScheme = useColorScheme() ?? "light";

   return (
      <View
         style={[
            styles.container,
            { backgroundColor: Colors[colorScheme].background },
         ]}
      >
         <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
         <Header />
         <View style={styles.content}>
            <Slot />
         </View>
      </View>
   );
}

// TODO: Are these styles unique?
const styles = StyleSheet.create({
   container: {
      flex: 1,
      paddingTop: 50,
   },
   content: {
      flex: 1,
   },
});
