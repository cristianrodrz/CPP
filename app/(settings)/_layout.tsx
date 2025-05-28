import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, StyleSheet } from "react-native";

import Header from "@/components/ui/Header";

export default function AppLayout() {
   return (
      <View style={styles.container}>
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
      backgroundColor: "#fff",
      paddingTop: 50,
   },
   content: {
      flex: 1,
   },
});
