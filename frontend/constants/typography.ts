import { Colors } from "./colors";

export const getTypography = (colorScheme: "light" | "dark") => {
   const colors = Colors[colorScheme];

   return {
      title: {
         fontSize: 24,
         fontWeight: "bold",
         color: colors.text,
      },
      subtitle: {
         fontSize: 16,
         color: colors.text,
         textAlign: "center",
         marginBottom: 40,
      },
      body: {
         fontSize: 16,
         color: colors.text,
      },
   };
};
