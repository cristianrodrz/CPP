import { Colors } from "@/constants/colors";
import React, { createContext, ReactNode, useContext } from "react";
import { useColorScheme } from "react-native";

interface Colors {
   [key: string]: string;
}

interface ThemeContextType {
   theme: "light" | "dark";
   colors: Colors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({
   children,
}) => {
   const colorScheme = useColorScheme() || "light";
   const value = { theme: colorScheme, colors: Colors[colorScheme] };

   return (
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
   );
};

export const useTheme = () => {
   const context = useContext(ThemeContext);
   if (context === undefined)
      throw new Error("useTheme must be used within a ThemeProvider");

   return context;
};
