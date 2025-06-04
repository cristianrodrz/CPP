import { StyleSheet, View, Text, DeviceEventEmitter } from "react-native";

import { Colors } from "@/constants/colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useAuth } from "@/context/AuthContext";
// import { ECGModule } from "@ihealth/ihealthlibrary-react-native";

export default function AppIndexScreen() {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   const { signOut, user, accessToken } = useAuth();

   // console.log(ECGModule);

   return (
      <View style={styles.container}>
         <Text style={styles.title}>Welcome to the App!</Text>
         {user && (
            <>
               <Text style={styles.userInfo}>
                  Name: {user.firstName} {user.lastName}
               </Text>
               <Text style={styles.userInfo}>Email: {user.email}</Text>
               <Text style={styles.userInfo}>User ID: {user.id}</Text>
            </>
         )}
         {accessToken && (
            <Text style={styles.tokenInfo}>Access Token present</Text>
         )}
         {/*<View style={styles.buttonContainer}>*/}
         {/*   <Button*/}
         {/*      title="Log Out"*/}
         {/*      onPress={handleLogout}*/}
         {/*      color={Colors[colorScheme].tint}*/}
         {/*   />*/}
         {/*</View>*/}
         {/*<Link href="/change-password" asChild>*/}
         {/*   <Pressable>*/}
         {/*      <Text>Change Password</Text>*/}
         {/*   </Pressable>*/}
         {/*</Link>*/}
      </View>
   );
}

const getStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      container: {
         flex: 1,
         justifyContent: "center",
         alignItems: "center",
         padding: 20,
         backgroundColor: Colors[colorScheme].background,
      },
      title: {
         fontSize: 24,
         fontWeight: "bold",
         marginBottom: 20,
         color: Colors[colorScheme].text,
      },
      userInfo: {
         fontSize: 16,
         marginBottom: 10,
         color: Colors[colorScheme].text,
      },
      tokenInfo: {
         fontSize: 12,
         color: Colors[colorScheme].icon,
         marginVertical: 10,
      },
      buttonContainer: {
         marginTop: 30,
      },
   });
