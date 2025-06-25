import React from "react";

import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AuthenticatedLayout from "./_authenticated-layout";

const RootLayout: React.FC = () => (
   <AuthProvider>
      <ThemeProvider>
         <AuthenticatedLayout />
      </ThemeProvider>
   </AuthProvider>
);

export default RootLayout;
