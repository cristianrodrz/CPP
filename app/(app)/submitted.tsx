import { View, Text, StyleSheet } from "react-native";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { CheckCircle } from "lucide-react-native"; // or use any icon you prefer

const SubmittedScreen = () => {
   const router = useRouter();

   useEffect(() => {
      const timeout = setTimeout(() => {
         router.replace("/(app)/devices"); // ✅ go back to devices screen
      }, 2000);

      return () => clearTimeout(timeout);
   }, []);

   return (
      <View style={styles.container}>
         <CheckCircle size={72} color="green" />
         <Text style={styles.text}>Reading Submitted!</Text>
      </View>
   );
};

const styles = StyleSheet.create({
   container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#fff",
   },
   text: {
      fontSize: 22,
      fontWeight: "bold",
      marginTop: 16,
   },
});

export default SubmittedScreen;
