import { Slot } from "expo-router";
import React from "react";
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
