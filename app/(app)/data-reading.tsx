import React from "react";
import { ScrollView, Pressable, Alert } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useIHealth } from "@/hooks/useIHealth";
import { styles } from "@/constants/styles";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getDeviceTypeBySDKType } from "@/constants/deviceTypes";

export default function DataReadingScreen() {
   const router = useRouter();
   const params = useLocalSearchParams();

   // Get device info from navigation params or connected device
   const deviceMac = params.deviceMac as string;
   const deviceType = params.deviceType as string;
   const deviceName = params.deviceName as string;

   const {
      connectedDevice,
      connectionStatus,
      // Use generic device data methods for multi-device support
      measurementStatus,
      currentMeasurement,
      measurementHistory,
      batteryLevel,
      batteryLastUpdated,
      startMeasurement,
      stopMeasurement,
      getBatteryLevel,
      getHistoryData,
      clearMeasurementHistory,
   } = useIHealth();

   // Get device configuration
   const deviceConfig = getDeviceTypeBySDKType(deviceType);

   // Use device info from params if available, otherwise fall back to connected device
   const currentDevice = {
      mac: deviceMac || connectedDevice?.mac,
      type: deviceType || connectedDevice?.type,
      name: deviceName || connectedDevice?.name || `${deviceType} Device`,
   };

   const handleStartMeasurement = () => {
      if (!currentDevice.mac || !currentDevice.type) {
         Alert.alert(
            "No Device Information",
            "Device information is missing. Please go back and select a device.",
         );
         return;
      }

      if (connectionStatus !== "connected") {
         Alert.alert(
            "Device Not Ready",
            "Please ensure the device is connected before starting measurement.",
         );
         return;
      }

      startMeasurement(currentDevice.mac, currentDevice.type);
   };

   const handleStopMeasurement = () => {
      if (!currentDevice.type) {
         return;
      }
      stopMeasurement(currentDevice.type);
   };

   const handleGetBattery = () => {
      if (!currentDevice.mac || !currentDevice.type) {
         Alert.alert(
            "No Device Information",
            "Device information is missing. Please go back and select a device.",
         );
         return;
      }

      getBatteryLevel(currentDevice.mac, currentDevice.type);
   };

   const handleGetHistory = () => {
      if (!currentDevice.mac || !currentDevice.type) {
         Alert.alert(
            "No Device Information",
            "Device information is missing. Please go back and select a device.",
         );
         return;
      }

      getHistoryData(currentDevice.mac, currentDevice.type);
   };

   const getMeasurementStatusColor = () => {
      switch (measurementStatus) {
         case "measuring":
            return "#fff3cd"; // Yellow
         case "completed":
            return "#d4edda"; // Green
         case "failed":
            return "#f8d7da"; // Red
         case "timeout":
            return "#f8d7da"; // Red
         default:
            return "#f8f9fa"; // Light gray
      }
   };

   const getMeasurementStatusText = () => {
      switch (measurementStatus) {
         case "measuring":
            return "Measuring...";
         case "completed":
            return "Measurement Complete";
         case "failed":
            return "Measurement Failed";
         case "timeout":
            return "Measurement Timeout";
         default:
            return "Ready to Measure";
      }
   };

   return (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
         <ThemedView style={styles.container}>
            <ThemedText
               style={{
                  fontSize: 28,
                  fontWeight: "bold",
                  textAlign: "center",
                  marginBottom: 30,
               }}
            >
               {deviceConfig?.name || currentDevice.name || "Device"} Data
               Reading
            </ThemedText>

            {/* Device Status */}
            <ThemedView
               style={{
                  backgroundColor: currentDevice.mac ? "#d4edda" : "#f8d7da",
                  padding: 20,
                  borderRadius: 12,
                  marginBottom: 20,
                  borderWidth: 1,
                  borderColor: currentDevice.mac ? "#c3e6cb" : "#f5c6cb",
               }}
            >
               <ThemedText
                  style={{
                     textAlign: "center",
                     color: currentDevice.mac ? "#155724" : "#721c24",
                     fontWeight: "bold",
                     fontSize: 16,
                  }}
               >
                  {currentDevice.mac
                     ? `${deviceConfig?.icon || "📱"} Device Connected`
                     : "No Device Connected"}
               </ThemedText>
               {currentDevice.mac && (
                  <ThemedText
                     style={{
                        textAlign: "center",
                        color: "#155724",
                        fontSize: 14,
                        marginTop: 5,
                     }}
                  >
                     {currentDevice.name} ({currentDevice.mac})
                  </ThemedText>
               )}
               {deviceConfig && (
                  <ThemedText
                     style={{
                        textAlign: "center",
                        color: "#155724",
                        fontSize: 12,
                        marginTop: 5,
                        fontStyle: "italic",
                     }}
                  >
                     {deviceConfig.description}
                  </ThemedText>
               )}
            </ThemedView>

            {/* Measurement Status */}
            <ThemedView
               style={{
                  backgroundColor: getMeasurementStatusColor(),
                  padding: 20,
                  borderRadius: 12,
                  marginBottom: 20,
                  borderWidth: 1,
                  borderColor: "#dee2e6",
               }}
            >
               <ThemedText
                  style={{
                     textAlign: "center",
                     fontWeight: "bold",
                     fontSize: 16,
                     marginBottom: 10,
                  }}
               >
                  {getMeasurementStatusText()}
               </ThemedText>

               {currentMeasurement && (
                  <ThemedView>
                     {/* Pulse Oximeter Data */}
                     {currentMeasurement.spo2 !== undefined && (
                        <>
                           <ThemedText
                              style={{
                                 textAlign: "center",
                                 fontSize: 14,
                                 marginBottom: 5,
                              }}
                           >
                              SpO2: {currentMeasurement.spo2}% | Heart Rate:{" "}
                              {currentMeasurement.heartRate} BPM
                           </ThemedText>
                           <ThemedText
                              style={{
                                 textAlign: "center",
                                 fontSize: 14,
                                 marginBottom: 5,
                              }}
                           >
                              Pulse Rate: {currentMeasurement.pulseRate} BPM |
                              PI: {currentMeasurement.pi}%
                           </ThemedText>
                        </>
                     )}

                     {/* Scale Data */}
                     {currentMeasurement.weight !== undefined && (
                        <>
                           <ThemedText
                              style={{
                                 textAlign: "center",
                                 fontSize: 14,
                                 marginBottom: 5,
                              }}
                           >
                              Weight: {currentMeasurement.weight}{" "}
                              {currentMeasurement.unit || "kg"}
                           </ThemedText>
                           {currentMeasurement.bmi && (
                              <ThemedText
                                 style={{
                                    textAlign: "center",
                                    fontSize: 14,
                                    marginBottom: 5,
                                 }}
                              >
                                 BMI: {currentMeasurement.bmi}
                              </ThemedText>
                           )}
                        </>
                     )}

                     {/* Blood Pressure Data */}
                     {currentMeasurement.systolic !== undefined && (
                        <ThemedText
                           style={{
                              textAlign: "center",
                              fontSize: 14,
                              marginBottom: 5,
                           }}
                        >
                           BP: {currentMeasurement.systolic}/
                           {currentMeasurement.diastolic} mmHg
                        </ThemedText>
                     )}

                     <ThemedText
                        style={{
                           textAlign: "center",
                           fontSize: 12,
                           color: "#666",
                        }}
                     >
                        {new Date(
                           currentMeasurement.timestamp,
                        ).toLocaleString()}
                     </ThemedText>
                  </ThemedView>
               )}
            </ThemedView>

            {/* Battery Status */}
            {batteryLevel !== null && (
               <ThemedView
                  style={{
                     backgroundColor: "#e7f3ff",
                     padding: 15,
                     borderRadius: 10,
                     marginBottom: 20,
                     borderWidth: 1,
                     borderColor: "#b3d9ff",
                  }}
               >
                  <ThemedText
                     style={{
                        textAlign: "center",
                        fontWeight: "bold",
                        fontSize: 14,
                     }}
                  >
                     🔋 Battery Level: {batteryLevel}%
                  </ThemedText>
                  {batteryLastUpdated && (
                     <ThemedText
                        style={{
                           textAlign: "center",
                           fontSize: 12,
                           color: "#666",
                           marginTop: 5,
                        }}
                     >
                        Last updated:{" "}
                        {new Date(batteryLastUpdated).toLocaleString()}
                     </ThemedText>
                  )}
               </ThemedView>
            )}

            {/* Control Buttons */}
            <ThemedView style={{ marginBottom: 20 }}>
               <ThemedText
                  style={{ fontSize: 20, fontWeight: "bold", marginBottom: 15 }}
               >
                  Controls
               </ThemedText>

               <Pressable
                  style={{
                     backgroundColor:
                        measurementStatus === "measuring"
                           ? "#dc3545"
                           : "#28a745",
                     padding: 15,
                     borderRadius: 10,
                     marginBottom: 10,
                     shadowColor: "#000",
                     shadowOffset: { width: 0, height: 2 },
                     shadowOpacity: 0.1,
                     shadowRadius: 3,
                     elevation: 3,
                  }}
                  onPress={
                     measurementStatus === "measuring"
                        ? handleStopMeasurement
                        : handleStartMeasurement
                  }
                  disabled={!connectedDevice}
               >
                  <ThemedText
                     style={{
                        color: "white",
                        textAlign: "center",
                        fontWeight: "bold",
                     }}
                  >
                     {measurementStatus === "measuring"
                        ? "🛑 Stop Measurement"
                        : "🫀 Start Measurement"}
                  </ThemedText>
               </Pressable>

               <Pressable
                  style={{
                     backgroundColor: "#007bff",
                     padding: 15,
                     borderRadius: 10,
                     marginBottom: 10,
                     shadowColor: "#000",
                     shadowOffset: { width: 0, height: 2 },
                     shadowOpacity: 0.1,
                     shadowRadius: 3,
                     elevation: 3,
                  }}
                  onPress={handleGetBattery}
                  disabled={!connectedDevice}
               >
                  <ThemedText
                     style={{
                        color: "white",
                        textAlign: "center",
                        fontWeight: "bold",
                     }}
                  >
                     🔋 Get Battery Level
                  </ThemedText>
               </Pressable>

               <Pressable
                  style={{
                     backgroundColor: "#6f42c1",
                     padding: 15,
                     borderRadius: 10,
                     marginBottom: 10,
                     shadowColor: "#000",
                     shadowOffset: { width: 0, height: 2 },
                     shadowOpacity: 0.1,
                     shadowRadius: 3,
                     elevation: 3,
                  }}
                  onPress={handleGetHistory}
                  disabled={!connectedDevice}
               >
                  <ThemedText
                     style={{
                        color: "white",
                        textAlign: "center",
                        fontWeight: "bold",
                     }}
                  >
                     📊 Get History Data
                  </ThemedText>
               </Pressable>
            </ThemedView>

            {/* Measurement History */}
            {measurementHistory.length > 0 && (
               <ThemedView>
                  <ThemedView
                     style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 15,
                     }}
                  >
                     <ThemedText style={{ fontSize: 20, fontWeight: "bold" }}>
                        Measurement History ({measurementHistory.length})
                     </ThemedText>
                     <Pressable
                        style={{
                           backgroundColor: "#6c757d",
                           paddingHorizontal: 12,
                           paddingVertical: 6,
                           borderRadius: 6,
                        }}
                        onPress={clearMeasurementHistory}
                     >
                        <ThemedText
                           style={{
                              color: "white",
                              fontSize: 12,
                              fontWeight: "bold",
                           }}
                        >
                           Clear
                        </ThemedText>
                     </Pressable>
                  </ThemedView>

                  {measurementHistory.slice(0, 5).map((measurement, index) => (
                     <ThemedView
                        key={index}
                        style={{
                           backgroundColor: "#f8f9fa",
                           padding: 15,
                           borderRadius: 10,
                           marginBottom: 10,
                           borderWidth: 1,
                           borderColor: "#dee2e6",
                        }}
                     >
                        <ThemedText
                           style={{ fontWeight: "bold", marginBottom: 5 }}
                        >
                           SpO2: {measurement.spo2}% | HR:{" "}
                           {measurement.heartRate} BPM
                        </ThemedText>
                        <ThemedText style={{ fontSize: 12, color: "#666" }}>
                           {new Date(measurement.timestamp).toLocaleString()}
                        </ThemedText>
                     </ThemedView>
                  ))}
               </ThemedView>
            )}

            {/* Back Button */}
            <Pressable
               style={{
                  backgroundColor: "#6c757d",
                  padding: 15,
                  borderRadius: 10,
                  marginTop: 20,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 3,
                  elevation: 3,
               }}
               onPress={() => router.back()}
            >
               <ThemedText
                  style={{
                     color: "white",
                     textAlign: "center",
                     fontWeight: "bold",
                  }}
               >
                  ← Back to Dashboard
               </ThemedText>
            </Pressable>
         </ThemedView>
      </ScrollView>
   );
}
