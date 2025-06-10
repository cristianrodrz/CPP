import {
   View,
   Text,
   ScrollView,
   SafeAreaView,
   StyleSheet,
   Pressable,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { ProgressBar } from "react-native-paper";
import { Image } from "expo-image";
import { useRouter } from "expo-router";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { getStyles } from "@/constants/styles";
import { apiService } from "@/service/api";
import DeviceCard from "@/components/ui/DeviceCard";

interface Device {
   id: string;
   name: string;
   brand: string;
   type: string;
   readings: number;
   imageUrl: string;
   backgroundColor: string;
}

type PairingStatus = "PAIRING" | "PAIRED" | "READY" | "NOTFOUND";

const DevicesScreen: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getScreenStyles(colorScheme);
   const commonStyles = getStyles(colorScheme);
   const router = useRouter();

   const [devices, setDevices] = useState<Array<Device>>([]);
   const [pairingStatus, setPairingStatus] = useState<PairingStatus>("READY");
   const [pairedDevice, setPairedDevice] = useState<Device | null>(null);

   const bottomSheetRef = useRef<BottomSheet>(null);

   const sheetIndexMap = {
      READY: -1,
      PAIRING: 1,
      NOTFOUND: 1,
   };

   useEffect(() => {
      const fetchData = async () => {
         const response = await apiService.get<Array<Device>>("/devices");
         setDevices(response);
      };

      fetchData();
   }, []);

   useEffect(() => {
      if (pairingStatus === "PAIRED") {
         bottomSheetRef.current?.close();
         router.push("/readings");
         setPairingStatus("READY");
         return;
      }

      const index = sheetIndexMap[pairingStatus];
      if (index === -1) {
         bottomSheetRef.current?.close();
      } else {
         bottomSheetRef.current?.snapToIndex(index);
      }
   }, [pairingStatus, router]);

   const handlePairDevice = async () => {
      if (pairingStatus !== "READY") return;

      setPairingStatus("PAIRING");

      setTimeout(() => {
         setPairingStatus("PAIRED");
      }, 7500);
   };

   const handleSheetChanges = useCallback(
      (index: number) => {
         console.log(index, pairingStatus);
         if (index !== 2 && pairingStatus === "PAIRED")
            setPairingStatus("READY");
      },
      [pairingStatus],
   );

   return (
      <SafeAreaView style={styles.safeArea}>
         <GestureHandlerRootView>
            <ScrollView contentContainerStyle={styles.scrollContainer}>
               <View style={styles.container}>
                  <Text style={styles.title}>Devices</Text>

                  <View style={styles.header}>
                     <Pressable
                        style={({ pressed }) => [
                           commonStyles.button,
                           pressed && commonStyles.buttonPressed,
                           pairingStatus !== "READY" &&
                              commonStyles.buttonDisabled,
                        ]}
                        onPress={handlePairDevice}
                     >
                        <Text style={commonStyles.buttonText}>
                           Pair a device
                        </Text>
                     </Pressable>
                  </View>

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

            <BottomSheet
               ref={bottomSheetRef}
               index={-1}
               snapPoints={["25%", "50%"]}
            >
               <BottomSheetView>
                  {pairingStatus === "PAIRING" && (
                     <View style={styles.drawerContainer}>
                        <Text style={styles.drawerTitle}>
                           Searching for devices
                        </Text>
                        <Text style={styles.drawerText}>
                           Make sure that your device is in pairing mode and
                           nearby.
                        </Text>
                        <ProgressBar
                           progress={0.5}
                           indeterminate
                           style={styles.drawerProgressBar}
                        />
                     </View>
                  )}
               </BottomSheetView>
            </BottomSheet>
         </GestureHandlerRootView>
      </SafeAreaView>
   );
};

const getScreenStyles = (colorScheme: "light" | "dark") =>
   StyleSheet.create({
      safeArea: {
         flex: 1,
         backgroundColor: Colors[colorScheme].background,
      },
      deviceImage: {
         flex: 1,
         width: 120,
         height: 120,
         borderRadius: 12,
         justifyContent: "center",
         alignItems: "center",
         marginBottom: spacing.md,
      },
      scrollContainer: {
         flexGrow: 1,
      },
      header: {
         marginBottom: spacing.xl,
      },
      drawerTitle: {
         fontSize: 22,
         fontWeight: "bold",
         color: Colors[colorScheme].text,
         marginBottom: spacing.sm,
      },
      drawerText: {
         color: Colors[colorScheme].text,
         textAlign: "center",
         marginBottom: spacing.xl,
      },
      drawerProgressBar: {
         width: 250,
         marginBottom: spacing.md,
      },
      drawerContainer: {
         flex: 1,
         width: "100%",
         paddingHorizontal: spacing.lg,
         paddingTop: spacing.md,
         justifyContent: "center",
         alignItems: "center",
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
   });

export default DevicesScreen;
