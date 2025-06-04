import React from "react";
import { View, Text, ScrollView, SafeAreaView, StyleSheet } from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";

interface Device {
   id: string;
   name: string;
   brand: string;
   type: string;
   readings: number;
   icon: string;
   backgroundColor: string;
}

const devices: Device[] = [
   {
      id: "1",
      name: "BP7921T",
      brand: "Omron",
      type: "Blood Pressure Monitor",
      readings: 12,
      icon: "🩺",
      backgroundColor: "#5A9FD4",
   },
   {
      id: "2",
      name: "Body+",
      brand: "Withings",
      type: "Smart Scale",
      readings: 25,
      icon: "⚖️",
      backgroundColor: "#E67E22",
   },
   {
      id: "3",
      name: "Charge 5",
      brand: "Fitbit",
      type: "Activity Tracker",
      readings: 30,
      icon: "⌚",
      backgroundColor: "#BDC3C7",
   },
   {
      id: "4",
      name: "Guide Me",
      brand: "Accu-Chek",
      type: "Glucose Meter",
      readings: 15,
      icon: "🩸",
      backgroundColor: "#16A085",
   },
];

const DeviceCard: React.FC<{
   device: Device;
   colorScheme: "light" | "dark";
}> = ({ device, colorScheme }) => {
   const styles = getStyles(colorScheme);

   return (
      <View style={styles.deviceCard}>
         <View
            style={[
               styles.deviceIcon,
               { backgroundColor: device.backgroundColor },
            ]}
         >
            <Text style={styles.deviceEmoji}>{device.icon}</Text>
         </View>
         <View style={styles.deviceInfo}>
            <Text style={styles.deviceName}>{device.name}</Text>
            <Text style={styles.deviceBrand}>By {device.brand}</Text>
            <Text style={styles.deviceType}>{device.type}</Text>
         </View>
         <View style={styles.readingsContainer}>
            <Text style={styles.readingsCount}>{device.readings} readings</Text>
         </View>
      </View>
   );
};

export default function DevicesScreen() {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   return (
      <SafeAreaView style={styles.safeArea}>
         <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
               <Text style={styles.title}>Devices</Text>

               <View style={styles.devicesContainer}>
                  {devices.map((device) => (
                     <DeviceCard
                        key={device.id}
                        device={device}
                        colorScheme={colorScheme}
                     />
                  ))}
               </View>
            </View>
         </ScrollView>
      </SafeAreaView>
   );
}

const getStyles = (colorScheme: "light" | "dark") =>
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
      devicesContainer: {
         gap: spacing.md,
      },
      deviceCard: {
         flexDirection: "row",
         alignItems: "center",
         backgroundColor: colorScheme === "light" ? "#FFFFFF" : "#2C2C2E",
         borderRadius: 16,
         padding: spacing.md,
         shadowColor: "#000",
         shadowOffset: {
            width: 0,
            height: 2,
         },
         shadowOpacity: 0.1,
         shadowRadius: 8,
         elevation: 4,
      },
      deviceIcon: {
         width: 60,
         height: 60,
         borderRadius: 12,
         justifyContent: "center",
         alignItems: "center",
         marginRight: spacing.md,
      },
      deviceEmoji: {
         fontSize: 24,
      },
      deviceInfo: {
         flex: 1,
      },
      deviceName: {
         fontSize: 18,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
         marginBottom: 2,
      },
      deviceBrand: {
         fontSize: 14,
         color: Colors.light.tint,
         marginBottom: 2,
      },
      deviceType: {
         fontSize: 14,
         color: Colors[colorScheme].icon,
      },
      readingsContainer: {
         alignItems: "flex-end",
      },
      readingsCount: {
         fontSize: 14,
         color: Colors[colorScheme].text,
         fontWeight: "500",
      },
   });
