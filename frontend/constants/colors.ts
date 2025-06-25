/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";

export const Colors = {
   light: {
      text: "#11181C",
      background: "#fff",
      tint: tintColorLight,
      icon: "#687076",
      tabIconDefault: "#687076",
      tabIconSelected: tintColorLight,
      error: "#FF3B30",
      card: "#FAFAFA",
      textMuted: "#687076",
      inputBackground: "#F0F0F0", // Added for light mode
      border: "#D1D1D1", // Added for light mode
   },
   dark: {
      text: "#ECEDEE",
      background: "#151718",
      tint: tintColorDark,
      icon: "#9BA1A6",
      tabIconDefault: "#9BA1A6",
      tabIconSelected: tintColorDark,
      error: "#FF453A",
      card: "#2C2C2E",
      textMuted: "#9BA1A6",
      inputBackground: "#2C2C2E", // Added for dark mode
      border: "#4A4A4C", // Added for dark mode
   },
};
