import {
   View,
   Text,
   ScrollView,
   SafeAreaView,
   StyleSheet,
   Pressable,
} from "react-native";
import React, { useEffect, useState } from "react";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import ReadingCard from "@/components/ui/ReadingCard";
import { getStyles as getCommonStyles } from "@/constants/styles";

interface Reading {
   id: string;
   systolic: number;
   diastolic: number;
   pulse: number;
   timestamp: string;
}

const mockReadings: Reading[] = [
   {
      id: "1",
      systolic: 120,
      diastolic: 80,
      pulse: 60,
      timestamp: new Date().toISOString(),
   },
   {
      id: "2",
      systolic: 115,
      diastolic: 75,
      pulse: 65,
      timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
   },
   {
      id: "3",
      systolic: 130,
      diastolic: 85,
      pulse: 70,
      timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
   },
   {
      id: "4",
      systolic: 125,
      diastolic: 82,
      pulse: 68,
      timestamp: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
   },
];

const ReadingsScreen: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getScreenStyles(colorScheme);
   const commonStyles = getCommonStyles(colorScheme);

   const [readings, setReadings] = useState<Array<Reading>>([]);
   const [isSaving, setIsSaving] = useState(false);

   useEffect(() => {
      // In a real app, you would fetch this data from an API
      setReadings(mockReadings);
   }, []);

   const handleSave = async () => {
      setIsSaving(true);
      console.log("Saving readings...", readings);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setIsSaving(false);
      // Here you might navigate back or show a success message
   };

   return (
      <SafeAreaView style={styles.safeArea}>
         <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
               <Text style={styles.title}>Readings</Text>

               <View style={styles.readingsContainer}>
                  {readings.map((reading) => (
                     <ReadingCard
                        key={reading.id}
                        reading={reading}
                        colorScheme={colorScheme}
                     />
                  ))}
               </View>
            </View>
         </ScrollView>
         <View style={styles.footer}>
            <Pressable
               style={({ pressed }) => [
                  commonStyles.button,
                  pressed && commonStyles.buttonPressed,
                  isSaving && commonStyles.buttonDisabled,
               ]}
               onPress={handleSave}
               disabled={isSaving}
            >
               <Text style={commonStyles.buttonText}>
                  {isSaving ? "Saving..." : "Save Readings"}
               </Text>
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
