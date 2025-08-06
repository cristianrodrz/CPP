# AdaptIT - Frontend FHIR Mobile MVP

A mobile application built with React Native and Expo, focused on implementing FHIR (Fast Healthcare Interoperability Resources) standards for healthcare data exchange.

## Project Overview

This application serves as a mobile MVP (Minimum Viable Product) for interacting with FHIR-based healthcare APIs. It provides a foundation for building healthcare applications that can securely access and display patient data in compliance with healthcare interoperability standards.

There are some note-worthy facts to keep in mind which can be helpful when working on the project.

1. **iHealth SDK Build Errors**: iHealth SDK uses an outdated build configuration that prevents some Java classes from compiling. To workaround this, a patch has been introduced to update the build config to a state where the library can now be built successfully without any errors. The patch is automatically applied by a post-install script every time packages are installed through npm.

2. **License**: A valid license is **strictly mandatory** for connecting to iHealth devices. Without it, the app will not be able to authenticate itself.

3. **Plugins**: The application leverages expo config plugins to inject essential changes at the native level of the application. This includes requesting the necessary permissions and configuring the required settings for ensuring a successful deployment for both platforms.

## Features

Here are some of the key features of the application.

- React Native with Expo framework
- Navigation using Expo Router with file-based routing
- Cross-platform support (iOS and Android)
- Theming capabilities with light/dark mode support
- UI components optimized for healthcare data display
- Exclusive support for iHealth devices
- Ability to extend support measuring devices of other brands

## Device Pairing

### Process

A key feature of the application is its ability to pair with healthcare measurement devices, particularly those manufactured by iHeatlh. The code base contains a number of hooks each responsible for a different set of steps necessary for connecting to a device.

The flow for connecting to a device will usually follow the steps below.

1. The user selects the type of device to connect to. This is a mandatory step for iHealth devices because the SDK can only scan for a device that the user has explicitly requested for.
2. Before scanning for devices, the user will be asked to grant any required permissions.
3. If all permissions are granted, the application will scan for the requested device type and return a list of nearby devices, should it find any.
4. The user can then choose to connect to a device.
5. A prompt to remember the device will be displayed. This is just a matter of convenience which saves the user the trouble of manually scanning for the same device again.
6. The application will attempt to establish a connection with the device.

### Implementation Detail

The device-pairing flow is managed by a number of hooks, each responsible for a certain part of the flow. The flow can be broken down into the following steps: authentication, scan, connection, measurement and disconnection. While it may appear that the hooks have been written with only iHealth in mind, the reality is that by virute of the flow's modular implementation, it is easily possible to extend each hook to make it compatible for not only future iHealth devices but also devices of other brands too.

A parent hook is used to encapsulate all of the other hooks. This makes for a much cleaner interface since UI components will only have to import the parent hook. The parent hook exposes the methods of all of the other hooks and is solely responsible for handing the state of all hooks simultaneously.

### Adding devices

From the implementation detail discussed earlier, we understand that pairing a device requires five major steps. In order to incorporate devices from other brands, each step must be extended to support the new brand. Care has been taken to keep the extension process simple and minimal.

1. Create a new device type by adding a new entry to `SUPPORTED_DEVICE_TYPES`. You can find this list in `constants/deviceTypes.ts`. Make a note of the `sdkDeviceType` property which will be key in identifying your device in later steps. By introducing your device here, the user will be able to see it in their list of scannable devices.
2. Add the appropriate listeners and method calls related to scanning for your new device in `hooks/iHealthScan.ts`.
3. Add the appropriate listeners for your new device in `hooks/iHealthConnect.ts`.
4. Create methods for calling all device-level functions related to measurements, batteries, etc. under `hooks/devices/`. These hooks should have the same external interface as the other hooks already present but will differ in implementation when it comes to calling your new device's native methods.
5. Add your device to `deviceRegistry` in `hooks/useIHealthDeviceData.ts`. The key should be exactly the same as `sdkDeviceType` from step 1. The value should be the device-specific hook that you created in step 3.

Depending on the new SDK being used, you may or may not need to perform authentication. Should it be necessary, authentication can be done side-by-side along with iHealth in the `useEffect` hook present in `hooks/useIHealth.ts`.

## Development Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS version recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/workflow/expo-cli/)
- iOS development requires macOS with Xcode installed
- Android development requires Android Studio with an emulator configured
- An iHealth SDK license for pairing with iHealth devices

### Setup Guide

After cloning the repository, follow these steps to properly set up the development environment:

#### 1. Install dependencies

```bash
npm install
```

#### 2. iOS Setup (macOS only)

```bash
cd ios
pod install
cd ..
```

> **Note**: iOS development requires a Mac. If you don't have a Mac, you can still work on Android development.

#### 3. Android Setup

- Make sure your PATH variable contains the path to your Android SDK.

   OR

- Create a `local.properties` file in the `android` directory
- Add the path to your Android SDK:
   - For macOS: `sdk.dir=/Users/USERNAME/Library/Android/sdk`
   - For Windows: `sdk.dir=C:\\Users\\USERNAME\\AppData\\Local\\Android\\Sdk`
   - For Linux: `sdk.dir=/home/USERNAME/Android/Sdk`

> **Note**: Replace USERNAME with your actual username.

#### 4. Environment Configuration

Create a file called `.env` in the root directory of the project. There should be one variable containing the URL to your backend.

```env
EXPO_PUBLIC_API_URL=BACKEND_URL
```

#### 5. License

A license is necessary for the application to work with iHealth devices. This license should be located in the root folder of the frontend module and should be named `com_anonymous_fhirmobilemvp_android.pem`. The prebuild step copies the license to a pre-determined folder for the application to work. This step will not complete successfully if the license is either missing or misplaced.

> **Note**: Replace BACKEND_URL with the actual URL to your backend.

### Installation

1. Clone the repository

   ```bash
   git clone <repository-url>
   cd fhir-mobile-mvp
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Perform prebuild

   ```bash
   npx expo prebuild --clean
   ```

4. Start the development server.
   ```bash
   npx expo start
   ```

> **Note**: It is recommended to explicitly set the port of your frontend application to avoid any port conflicts.

### Running on Devices

- **iOS Simulator**: Press `i` in the terminal or click on "Run on iOS simulator" in the Expo Developer Tools
- **Android Emulator**: Press `a` in the terminal or click on "Run on Android device/emulator" in the Expo Developer Tools
- **Physical Device**: Scan the QR code with the Expo Go app (limited functionality) or create a development build

### Troubleshooting

#### Android Build Issues

- Make sure your `local.properties` file contains the correct Android SDK path
- Run `cd android && ./gradlew clean` to clean the Android build

#### iOS Build Issues

- Make sure you've run `pod install` in the iOS directory
- Check that Xcode is properly installed and updated
- Run `cd ios && pod update` if you encounter CocoaPods dependency issues

## Building for Production

### Android

```bash
eas build -p android
```

### iOS

```bash
eas build -p ios
```

## Project Structure

- `/app` - Main application code with file-based routing
- `/components` - Reusable UI components
- `/constants` - Application constants and configuration
- `/hooks` - Custom React hooks
- `/assets` - Static assets like images and fonts

---
