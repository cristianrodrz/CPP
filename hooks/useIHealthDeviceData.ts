import { useState, useEffect, useRef } from "react";
import { DeviceEventEmitter } from "react-native";
import { PO3Module } from "@ihealth/ihealthlibrary-react-native";
import { DeviceTypeConfig } from "@/constants/deviceTypes";

export interface DeviceMeasurementData {
   // Common fields for all devices
   timestamp: string;
   deviceMac: string;
   deviceType: string;

   // Pulse Oximeter specific
   spo2?: number;
   heartRate?: number;
   pulseRate?: number;
   pi?: number; // Perfusion Index

   // Scale specific
   weight?: number;
   unit?: string;
   bmi?: number;
   bodyFat?: number;
   muscle?: number;
   bone?: number;
   water?: number;

   // Blood pressure specific
   systolic?: number;
   diastolic?: number;
   meanArterialPressure?: number;

   // Battery info (common)
   batteryLevel?: number;
}

export interface DeviceBatteryData {
   batteryLevel: number;
   deviceMac: string;
   deviceType: string;
   timestamp: string;
}

export type DeviceMeasurementStatus =
   | "idle"
   | "measuring"
   | "completed"
   | "failed"
   | "timeout";

export interface UseIHealthDeviceDataReturn {
   // Measurement state
   measurementStatus: DeviceMeasurementStatus;
   currentMeasurement: DeviceMeasurementData | null;
   measurementHistory: DeviceMeasurementData[];

   // Battery state
   batteryLevel: number | null;
   batteryLastUpdated: string | null;

   // Actions
   startMeasurement: (deviceMac: string, deviceType: string) => void;
   stopMeasurement: (deviceType: string) => void;
   getBatteryLevel: (deviceMac: string, deviceType: string) => void;
   getHistoryData: (deviceMac: string, deviceType: string) => void;
   clearMeasurementHistory: () => void;
}

export const useIHealthDeviceData = (): UseIHealthDeviceDataReturn => {
   const [measurementStatus, setMeasurementStatus] =
      useState<DeviceMeasurementStatus>("idle");
   const [currentMeasurement, setCurrentMeasurement] =
      useState<DeviceMeasurementData | null>(null);
   const [measurementHistory, setMeasurementHistory] = useState<
      DeviceMeasurementData[]
   >([]);
   const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
   const [batteryLastUpdated, setBatteryLastUpdated] = useState<string | null>(
      null,
   );

   const measurementTimeoutRef = useRef<number | null>(null);

   useEffect(() => {
      const handleDeviceNotification = (event: any, deviceType: string) => {
         try {
            const eventData =
               typeof event === "string" ? JSON.parse(event) : event;

            if (eventData.action) {
               console.log(
                  `MEASUREMENT EVENT: Received ${eventData.action} from ${deviceType}`,
               );

               // Handle measurement events (device-agnostic)
               if (eventData.action.includes("livedata")) {
                  console.log(
                     "MEASUREMENT EVENT: Live data received - measurement in progress",
                  );
                  setMeasurementStatus("measuring");
               } else if (eventData.action.includes("resultdata")) {
                  console.log(
                     "MEASUREMENT EVENT: Final result received - measurement completed",
                  );
                  setMeasurementStatus("completed");

                  // Create measurement data based on device type
                  let finalMeasurement: DeviceMeasurementData;

                  if (deviceType === "PO3") {
                     finalMeasurement = {
                        spo2: eventData.spo2 || 0,
                        heartRate: eventData.heartRate || eventData.pulse || 0,
                        pulseRate: eventData.pulse || eventData.heartRate || 0,
                        pi: eventData.pi || 0,
                        timestamp: new Date().toISOString(),
                        deviceMac: eventData.mac || "",
                        deviceType: "PO3",
                     };
                  } else {
                     // Generic measurement data for other device types
                     finalMeasurement = {
                        spo2: eventData.spo2 || 0,
                        heartRate: eventData.heartRate || eventData.pulse || 0,
                        pulseRate: eventData.pulse || eventData.heartRate || 0,
                        pi: eventData.pi || 0,
                        timestamp: new Date().toISOString(),
                        deviceMac: eventData.mac || "",
                        deviceType: deviceType,
                     };
                  }

                  setCurrentMeasurement(finalMeasurement);
                  setMeasurementHistory((prev) => [finalMeasurement, ...prev]);

                  if (measurementTimeoutRef.current) {
                     clearTimeout(measurementTimeoutRef.current);
                     measurementTimeoutRef.current = null;
                  }
               } else if (eventData.action.includes("battery")) {
                  // Handle battery events (device-agnostic)
                  setBatteryLevel(
                     eventData.BATTERY_PO ||
                        eventData.battery ||
                        eventData.batteryLevel ||
                        null,
                  );
                  setBatteryLastUpdated(new Date().toISOString());
               } else if (eventData.action.includes("error")) {
                  console.error(`${deviceType} measurement error:`, eventData);
                  setMeasurementStatus("failed");
                  if (measurementTimeoutRef.current) {
                     clearTimeout(measurementTimeoutRef.current);
                     measurementTimeoutRef.current = null;
                  }
               } else if (eventData.action.includes("NO_OFFLINEDATA")) {
                  // No offline data available on device (not an error)
               }
            }
         } catch (error) {
            console.error(`Error parsing ${deviceType} event:`, error);
         }
      };

      // Set up listeners for different device types
      const po3Listener = DeviceEventEmitter.addListener(
         PO3Module.Event_Notify,
         (event: any) => handleDeviceNotification(event, "PO3"),
      );

      // TODO: Add listeners for other device types
      // const hs2sListener = DeviceEventEmitter.addListener(
      //   HS2SModule.Event_Notify,
      //   (event: any) => handleDeviceNotification(event, "HS2S"),
      // );

      return () => {
         po3Listener.remove();
         // hs2sListener?.remove();
         if (measurementTimeoutRef.current) {
            clearTimeout(measurementTimeoutRef.current);
         }
      };
   }, []);

   const startMeasurement = (deviceMac: string, deviceType: string) => {
      console.log(
         `🔬 MEASUREMENT: Initiating measurement for ${deviceType} device: ${deviceMac}`,
      );

      if (measurementTimeoutRef.current) {
         console.log("MEASUREMENT: Clearing existing timeout");
         clearTimeout(measurementTimeoutRef.current);
         measurementTimeoutRef.current = null;
      }

      console.log("MEASUREMENT: Setting status to 'measuring'");
      setMeasurementStatus("measuring");
      setCurrentMeasurement(null);

      try {
         switch (deviceType) {
            case "PO3":
               console.log("MEASUREMENT: Calling PO3Module.startMeasure()");
               PO3Module.startMeasure(deviceMac);
               console.log(
                  "MEASUREMENT: PO3Module.startMeasure() call completed successfully",
               );
               break;
            // TODO: Add cases for other device types
            // case "HS2S":
            //   HS2SModule.startMeasurement(deviceMac);
            //   break;
            default:
               console.error(
                  `MEASUREMENT ERROR: Unsupported device type: ${deviceType}`,
               );
               setMeasurementStatus("failed");
               return;
         }

         console.log("MEASUREMENT: Setting 60-second timeout");
         const timeout = setTimeout(() => {
            console.log(
               "🔬 MEASUREMENT: Timeout reached - no measurement received",
            );
            setMeasurementStatus("timeout");
         }, 60000);
         measurementTimeoutRef.current = timeout;

         console.log(
            "MEASUREMENT: Measurement initiation complete, waiting for device response",
         );
      } catch (error) {
         console.error(
            "MEASUREMENT ERROR: Failed to start measurement:",
            error,
         );
         setMeasurementStatus("failed");
      }
   };

   const stopMeasurement = (deviceType: string) => {
      if (measurementTimeoutRef.current) {
         clearTimeout(measurementTimeoutRef.current);
         measurementTimeoutRef.current = null;
      }

      try {
         switch (deviceType) {
            case "PO3":
               // PO3 measurement will complete naturally (no stop method available)
               break;
            // TODO: Add cases for other device types
            default:
               console.error(
                  `Unsupported device type for stopping measurement: ${deviceType}`,
               );
         }
      } catch (error) {
         console.error("Failed to stop measurement:", error);
      }

      setMeasurementStatus("idle");
   };

   const getBatteryLevel = (deviceMac: string, deviceType: string) => {
      try {
         switch (deviceType) {
            case "PO3":
               PO3Module.getBattery(deviceMac);
               break;
            // TODO: Add cases for other device types
            default:
               console.error(
                  `Unsupported device type for battery check: ${deviceType}`,
               );
         }
      } catch (error) {
         console.error("Failed to get battery level:", error);
      }
   };

   const getHistoryData = (deviceMac: string, deviceType: string) => {
      try {
         switch (deviceType) {
            case "PO3":
               PO3Module.getHistoryData(deviceMac);
               break;
            // TODO: Add cases for other device types
            default:
               console.error(
                  `Unsupported device type for history data: ${deviceType}`,
               );
         }
      } catch (error) {
         console.error("Failed to get history data:", error);
      }
   };

   const clearMeasurementHistory = () => {
      setMeasurementHistory([]);
   };

   return {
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
   };
};
