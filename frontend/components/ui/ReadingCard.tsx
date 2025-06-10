import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { Colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { getStyles } from "@/constants/styles";

interface Reading {
   id: string;
   systolic: number;
   diastolic: number;
   pulse: number;
   timestamp: string;
}

interface ReadingCardProps {
   reading: Reading;
   colorScheme: "light" | "dark";
}

const ReadingCard: React.FC<ReadingCardProps> = ({ reading, colorScheme }) => {
   const styles = getCardStyles(colorScheme);
   const commonStyles = getStyles(colorScheme);

   const readingDate = new Date(reading.timestamp);
   const formattedDate = `${readingDate.toLocaleDateString()} ${readingDate.toLocaleTimeString()}`;

   return (
      <View style={styles.card}>
         <View style={styles.header}>
            <Text style={styles.headerText}>Blood Pressure</Text>
            <Text style={styles.dateText}>{formattedDate}</Text>
         </View>
         <View style={styles.readings}>
            <View style={styles.reading}>
               <Text style={styles.readingValue}>{reading.systolic}</Text>
               <Text style={styles.readingUnit}>sys</Text>
            </View>
            <View style={styles.reading}>
               <Text style={styles.readingValue}>{reading.diastolic}</Text>
               <Text style={styles.readingUnit}>dia</Text>
            </View>
            <View style={styles.reading}>
               <Text style={styles.readingValue}>{reading.pulse}</Text>
               <Text style={styles.readingUnit}>pul</Text>
            </View>
         </View>
      </View>
   );
};

const getCardStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      card: {
         backgroundColor: Colors[colorScheme].card,
         borderRadius: 12,
         padding: spacing.md,
         ...getStyles(colorScheme).shadow,
      },
      header: {
         flexDirection: "row",
         justifyContent: "space-between",
         alignItems: "center",
         marginBottom: spacing.lg,
      },
      headerText: {
         fontSize: 18,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
      },
      dateText: {
         fontSize: 14,
         color: Colors[colorScheme].textMuted,
      },
      readings: {
         flexDirection: "row",
         justifyContent: "space-around",
      },
      reading: {
         alignItems: "center",
         gap: spacing.xs,
      },
      readingValue: {
         fontSize: 24,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
      },
      readingUnit: {
         fontSize: 14,
         color: Colors[colorScheme].textMuted,
         textTransform: "uppercase",
      },
   });

export default ReadingCard;
