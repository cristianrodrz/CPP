import React from "react";
import { View, Image } from "react-native";
import { useColorScheme } from "@/hooks/useColorScheme";
import { getStyles } from "@/constants/styles";

const Header: React.FC = () => {
   const colorScheme = useColorScheme() ?? "light";
   const styles = getStyles(colorScheme);

   return (
      <View style={styles.header}>
         <Image
            source={
               colorScheme === "light"
                  ? require("@/assets/images/adaptit_logo_dark.png")
                  : require("@/assets/images/adaptit_logo_light.png")
            }
            style={styles.logo}
            resizeMode="contain"
         />
      </View>
   );
};

export default Header;
