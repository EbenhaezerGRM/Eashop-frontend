import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { API_ACTION } from "../../config";
import { useApi } from "../api/useApi";

export interface UserAddress {
  id: number;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  district: string;
  postalCode: string;
  notes: string;
  isDefault: boolean;
}

export interface AuthUser {
  id: number;
  sellerId: number;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  addresses: UserAddress[];
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;

  handleLoginSuccess: (token: string) => void;
  handleSetUser: (user: AuthUser) => void;
  handleLogout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "eashop_access_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const { request } = useApi();

  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY),
  );

  const [user, setUser] = useState<AuthUser | null>(null);

  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY)),
  );

  // Save user information to context.
  const handleSetUser = useCallback((userData: AuthUser) => {
    setUser(userData);
  }, []);

  // Save access token after successful login.
  const handleLoginSuccess = useCallback((accessToken: string) => {
    localStorage.setItem(TOKEN_KEY, accessToken);

    setToken(accessToken);
    setUser(null);
    setIsAuthLoading(true);
  }, []);

  // Clear authentication session.
  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);

    setToken(null);
    setUser(null);
    setIsAuthLoading(false);
  }, []);

  // Retrieve current user from API.
  useEffect(() => {
    let isActive = true;

    const retrieveCurrentUser = async () => {
      if (!token) {
        setUser(null);
        setIsAuthLoading(false);
        return;
      }

      setIsAuthLoading(true);

      const response = await request({
        method: "GET",
        endpoint: API_ACTION.AUTHENTICATION.GET_CURRENT_USER,
        payload: {},
      });

      if (!isActive) return;

      if (response?.data) {
        handleSetUser(response.data);
      } else {
        handleLogout();
      }

      setIsAuthLoading(false);
    };

    retrieveCurrentUser();

    return () => {
      isActive = false;
    };
  }, [token, request, handleSetUser, handleLogout]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && user),
        isAuthLoading,
        handleLoginSuccess,
        handleSetUser,
        handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
