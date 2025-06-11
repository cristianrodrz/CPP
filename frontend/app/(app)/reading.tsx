import {
   View,
   Text,
   ScrollView,
   SafeAreaView,
   StyleSheet,
   Pressable,
   TextInput,
} from "react-native";
import React, { useEffect, useState } from "react";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { getStyles as getCommonStyles } from "@/constants/styles";
import HorizontalRule from "@/components/ui/HorizontalRule";
import { Checkbox } from "react-native-paper";
import { apiService } from "@/service/api";
import { useAuth } from "@/context/AuthContext";
import { useLocalSearchParams, useRouter } from "expo-router";
import { BackendUser } from "@/types/auth";

interface Reading {
   [key: string]: number | string | undefined;
   systolic: number;
   diastolic: number;
   pulse: number;
   timestamp: string;
}

interface SampleTags {
   [key: string]: boolean;
   coughing: boolean;
   headache: boolean;
}

interface ReadingResponse {
   id: number;
   user: BackendUser;
   details: { deviceReading: any; tags: any; additionalNotes: string };
}

const mockReading = {
   systolic: 120,
   diastolic: 80,
   pulse: 60,
   timestamp: new Date().toISOString(),
} as Reading;

const ReadingScreen: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const commonStyles = getCommonStyles(colorScheme);
   const styles = getScreenStyles(colorScheme);

   const { accessToken } = useAuth();
   const router = useRouter();
   const params = useLocalSearchParams<{ id?: string }>();

   // TODO: Instead of spamming params.id, store it in a state variable?
   const [reading, setReading] = useState<any>(null);
   const [tags, setTags] = useState<SampleTags>({
      coughing: false,
      headache: false,
   });
   const [additionalNotes, setAdditionalNotes] = useState<string>("");
   const [isSaving, setIsSaving] = useState(false);

   useEffect(() => {
      const fetchData = async () => {
         if (accessToken) {
            const response = await apiService.get<ReadingResponse>(
               `/readings/${params.id}`,
               accessToken,
            );

            setReading(response.details.deviceReading);
            setTags(response.details.tags);
            setAdditionalNotes(response.details.additionalNotes);
         }
      };

      fetchData();
   }, [params.id]);

   const handleSave = async () => {
      setIsSaving(true);

      if (accessToken) {
         const reading = {
            details: {
               deviceReading: { ...mockReading },
               tags: { ...tags },
               additionalNotes,
            },
         };

         await apiService.post("/readings", reading, accessToken);
         router.push("/(app)/reading-list");
      }

      setIsSaving(false);
   };

   return (
      <SafeAreaView style={styles.safeArea}>
         <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
               <Text style={styles.title}>
                  {params.id ? "Reading" : "Review"}
               </Text>

               <View style={styles.box}>
                  <Text style={styles.boxHeader}>Device Reading</Text>
                  <HorizontalRule marginBottom={spacing.md} />
                  {/* TODO: Replace mock reading */}
                  {Object.keys(reading || mockReading).map((key) => (
                     <View key={key} style={styles.itemGroup}>
                        <Text style={styles.itemHeader}>
                           {key.charAt(0).toUpperCase() + key.slice(1)}
                        </Text>
                        <Text style={styles.itemDetail}>
                           {mockReading[key]}
                        </Text>
                     </View>
                  ))}
               </View>

               <View style={styles.box}>
                  <Text style={styles.boxHeader}>Symptoms</Text>
                  <HorizontalRule marginBottom={spacing.md} />
                  {Object.keys(tags).map((key) => (
                     <View key={key} style={styles.symptom}>
                        <Text style={styles.itemHeader}>
                           {key.charAt(0).toUpperCase() + key.slice(1)}
                        </Text>
                        <Checkbox
                           status={tags[key] ? "checked" : "unchecked"}
                           disabled={params.id ? true : false}
                           onPress={() => {
                              const newTags = { ...tags };
                              newTags[key] = !tags[key];
                              setTags(newTags);
                           }}
                        />
                     </View>
                  ))}
               </View>

               <View style={styles.box}>
                  <Text style={styles.boxHeader}>Additional Notes</Text>
                  <HorizontalRule marginBottom={spacing.md} />
                  <TextInput
                     style={styles.noteBox}
                     placeholder="Enter any other observations here"
                     placeholderTextColor={Colors[colorScheme].textMuted}
                     value={additionalNotes}
                     onChangeText={setAdditionalNotes}
                     multiline
                  />
               </View>
            </View>
         </ScrollView>

         {!params.id && (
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
                     {isSaving ? "Saving..." : "Save"}
                  </Text>
               </Pressable>
            </View>
         )}
      </SafeAreaView>
   );
};

const getScreenStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      safeArea: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
      },
      boxHeader: {
         fontSize: 18,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
         marginBottom: spacing.sm,
      },
      itemGroup: {
         marginBottom: spacing.md,
      },
      itemHeader: {
         fontSize: 14,
      },
      itemDetail: {
         fontSize: 24,
         fontWeight: "semibold",
         color: Colors[colorScheme].text,
      },
      symptom: {
         display: "flex",
         flexDirection: "row",
         flex: 1,
         justifyContent: "space-between",
      },
      box: {
         backgroundColor: Colors[colorScheme].card,
         borderRadius: 12,
         padding: spacing.md,
         shadowColor: "#000",
         shadowOffset: { width: 0, height: 1 },
         shadowOpacity: 0.1,
         shadowRadius: 4,
         elevation: 3,
         marginBottom: spacing.lg,
      },
      noteBox: {
         color: Colors[colorScheme].text,
         fontSize: 16,
         minHeight: 100,
         textAlignVertical: "top",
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

export default ReadingScreen;
