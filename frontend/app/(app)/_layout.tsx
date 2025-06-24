import { useMemo } from "react";
import { Slot } from "expo-router";
import { View, StyleSheet } from "react-native";

import Header from "@/components/ui/Header";
import Navigation from "@/components/ui/Navigation";
import { ThemeColors, useTheme } from "@/context/ThemeContext";

const AppLayout: React.FC = () => {
   const { colors } = useTheme();
   const styles = useMemo(() => getStyles(colors), [colors]);

   return (
      <View style={styles.container}>
         <Header />
         <View style={styles.content}>
            <Slot />
         </View>
         <Navigation />
      </View>
   );
};

const getStyles = (colors: ThemeColors) => {
   return StyleSheet.create({
      container: {
         flex: 1,
         backgroundColor: colors.background,
         paddingTop: 50,
      },
      content: {
         flex: 1,
      },
   });
};

export default AppLayout;
