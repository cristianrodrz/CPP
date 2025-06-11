import React, { useEffect, useState } from "react";
import {
   View,
   Text,
   ScrollView,
   SafeAreaView,
   StyleSheet,
   Pressable,
   TouchableOpacity,
} from "react-native";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import ReadingCard from "@/components/ui/ReadingCard";
import { getStyles as getCommonStyles } from "@/constants/styles";
import { useRouter } from "expo-router";
import { apiService } from "@/service/api";
import { useAuth } from "@/context/AuthContext";

const ReadingsScreen: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getScreenStyles(colorScheme);
   const commonStyles = getCommonStyles(colorScheme);

   const { accessToken } = useAuth();
   const router = useRouter();
   const [readings, setReadings] = useState<any[]>([]);

   useEffect(() => {
      const fetchData = async () => {
         if (accessToken) {
            const readings = await apiService.get<any[]>(
               "/readings?page=all", // TODO: Paginate this
               accessToken,
            );
            setReadings(readings);
         }
      };

      fetchData();
   }, []);

   return (
      <SafeAreaView style={styles.safeArea}>
         <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
               <Text style={styles.title}>Readings</Text>

               <View style={styles.readingsContainer}>
                  {readings.length > 0 ? (
                     readings.map((reading) => (
                        <TouchableOpacity
                           key={reading.id}
                           onPress={() =>
                              router.push(`/(app)/reading?id=${reading.id}`)
                           }
                        >
                           <ReadingCard
                              reading={reading.details.deviceReading}
                              colorScheme={colorScheme}
                           />
                        </TouchableOpacity>
                     ))
                  ) : (
                     <Text>No readings found.</Text>
                  )}
               </View>
            </View>
         </ScrollView>
         <View style={styles.footer}>
            <Pressable
               style={({ pressed }) => [
                  commonStyles.button,
                  pressed && commonStyles.buttonPressed,
               ]}
               onPress={() => router.push("/(app)/reading")}
            >
               <Text style={commonStyles.buttonText}>New Reading</Text>
            </Pressable>
         </View>
      </SafeAreaView>
   );
};

const getScreenStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      safeArea: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
      },
      scrollContainer: {
         flexGrow: 1,
      },
      container: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
         paddingHorizontal: spacing.lg,
         paddingTop: spacing.md,
      },
      title: {
         fontSize: 28,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
         textAlign: "center",
         marginBottom: spacing.xl,
      },
      readingsContainer: {
         gap: spacing.md,
      },
      footer: {
         paddingHorizontal: spacing.lg,
         paddingVertical: spacing.md,
      },
   });

export default ReadingsScreen;
