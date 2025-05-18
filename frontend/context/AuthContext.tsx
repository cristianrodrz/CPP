import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import * as SecureStore from "expo-secure-store";

interface AuthState {
  authToken: string | null;
  userId: number | null;
  email: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  signIn: (data: LoginResponse) => Promise<void>;
  signOut: () => Promise<void>;
}

import { LoginResponse } from "@/types/auth";

const TOKEN_KEY = "authToken";
const USER_ID_KEY = "userId";
const EMAIL_KEY = "email";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    authToken: null,
    userId: null,
    email: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        const userIdStr = await SecureStore.getItemAsync(USER_ID_KEY);
        const email = await SecureStore.getItemAsync(EMAIL_KEY);

        if (token && userIdStr && email) {
          setAuthState({
            authToken: token,
            userId: parseInt(userIdStr, 10),
            email: email,
            isAuthenticated: true,
            isLoading: false,
          });
          console.log("Auth data loaded from storage.");
        } else {
          setAuthState((prev) => ({
            ...prev,
            isLoading: false,
          }));
        }
      } catch (e) {
        console.error("Failed to load auth data from storage", e);
        setAuthState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    loadAuthData();
  }, []);

  // Sign In function
  const signIn = async (data: LoginResponse) => {
    try {
      setAuthState({
        authToken: data.token,
        userId: data.userId,
        email: data.email,
        isAuthenticated: true,
        isLoading: false,
      });
      // Store data securely
      await SecureStore.setItemAsync(TOKEN_KEY, data.token);
      await SecureStore.setItemAsync(USER_ID_KEY, String(data.userId)); // Store as string
      await SecureStore.setItemAsync(EMAIL_KEY, data.email);
      console.log("Auth data saved to storage.");
    } catch (e) {
      console.error("Failed to save auth data", e);
    }
  };

  // Sign Out function
  const signOut = async () => {
    try {
      // Clear data from storage
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_ID_KEY);
      await SecureStore.deleteItemAsync(EMAIL_KEY);
      console.log("Auth data deleted from storage.");
    } catch (e) {
      console.error("Failed to delete auth data", e);
    } finally {
      // Reset state regardless of storage deletion success/failure
      setAuthState({
        authToken: null,
        userId: null,
        email: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  };

  // Value provided to consuming components
  const value = {
    ...authState,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use the AuthContext
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
