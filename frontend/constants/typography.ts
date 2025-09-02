import { StyleSheet } from "react-native";
import { Colors } from "./colors";

export const getTypography = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      title: {
         fontSize: 24,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
      },
      subtitle: {
         fontSize: 16,
         color: Colors[colorScheme].text,
         textAlign: "center",
         marginBottom: 40,
      },
      body: {
         fontSize: 16,
         color: Colors[colorScheme].text,
      },
   });
