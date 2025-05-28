import { Slot } from "expo-router";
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
      paddingTop: 50,
      backgroundColor: "#fff",
   },
   content: {
      flex: 1,
   },
});
