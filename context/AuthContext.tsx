import React, {
   createContext,
   useContext,
   useState,
   useEffect,
   ReactNode,
} from "react";
import * as SecureStore from "expo-secure-store";
import { apiService } from "@/service/api";
import { LoginResponse, BackendUser } from "@/types/auth";

interface AuthState {
   accessToken: string | null;
   refreshToken: string | null;
   user: BackendUser | null;
   isAuthenticated: boolean;
   isLoading: boolean;
}

interface AuthContextType extends AuthState {
   signIn: (data: LoginResponse) => Promise<void>;
   processSignupSuccess: (userData: BackendUser) => void;
   signOut: () => Promise<void>;
   getAccessToken: () => Promise<string | null>;
}

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_INFO_KEY = "userInfo";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
   children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
   const [authState, setAuthState] = useState<AuthState>({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: true,
   });

   useEffect(() => {
      const loadAuthData = async () => {
         try {
            const accessToken = await SecureStore.getItemAsync(
               ACCESS_TOKEN_KEY
            );
            const refreshToken = await SecureStore.getItemAsync(
               REFRESH_TOKEN_KEY
            );
            const userInfoStr = await SecureStore.getItemAsync(USER_INFO_KEY);
            let user: BackendUser | null = null;

            if (userInfoStr) {
               try {
                  user = JSON.parse(userInfoStr);
               } catch (e) {
                  console.error("Failed to parse user info from storage", e);
               }
            }

            if (accessToken && refreshToken) {
               setAuthState({
                  accessToken,
                  refreshToken,
                  user,
                  isAuthenticated: true,
                  isLoading: false,
               });
               console.log("Auth tokens loaded from storage.");
            } else {
               setAuthState((prev) => ({
                  ...prev,
                  user: null,
                  isLoading: false,
               }));
            }
         } catch (e) {
            console.error("Failed to load auth data from storage", e);
            setAuthState((prev) => ({ ...prev, user: null, isLoading: false }));
         }
      };

      loadAuthData();
   }, []);

   // Sign In function
   const signIn = async (data: LoginResponse) => {
      try {
         setAuthState({
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            user: authState.user,
            isAuthenticated: true,
            isLoading: false,
         });
         // Store data securely
         await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, data.access_token);
         await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refresh_token);
         console.log("Access and Refresh tokens saved to storage.");
      } catch (e) {
         console.error("Failed to save auth data", e);
      }
   };

   // Process Signup Success (handles response from /users/registration)
   const processSignupSuccess = async (userData: BackendUser) => {
      try {
         console.log("User registered, basic info:", userData);
      } catch (e) {
         console.error("Failed to process signup data", e);
      }
   };

   // Sign Out function
   const signOut = async () => {
      const currentRefreshToken = authState.refreshToken;

      setAuthState({
         accessToken: null,
         refreshToken: null,
         user: null,
         isAuthenticated: false,
         isLoading: false,
      });

      try {
         // Clear data from storage
         await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
         await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
         await SecureStore.deleteItemAsync(USER_INFO_KEY);
         console.log("Auth tokens deleted from storage.");

         if (currentRefreshToken) {
            try {
               // Call backend logout endpoint with the refresh token
               await apiService.post<string>(
                  "/users/logout",
                  {},
                  currentRefreshToken
               );
               console.log("Successfully logged out from backend.");
            } catch (e) {
               console.error(
                  "Failed to logout from backend, but cleared local session.",
                  e
               );
            }
         }
      } catch (e) {
         console.error("Failed to delete auth data", e);
      }
   };

   // Get current access token, handling refresh if needed
   const getAccessToken = async (): Promise<string | null> => {
      if (authState.accessToken) {
         return authState.accessToken;
      }
      return null;
   };

   // Value provided to consuming components
   const value = {
      ...authState,
      signIn,
      processSignupSuccess,
      signOut,
      getAccessToken,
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
