import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  saveAuthToken: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    localStorage.getItem("access_token")
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

const clearSession = useCallback(() => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("token");
  setAccessToken(null);
  setUser(null);
}, []);

  const fetchCurrentUser = useCallback(
    async (token: string) => {
      try {
        const res = await axios.get(`${API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(res.data.data);
      } catch {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
          clearSession();
          return;
        }
        try {
          const refreshRes = await axios.post(`${API_URL}/auth/refresh`, {
            refresh_token: refreshToken,
            mode: "json",
          });
          const newAccess = refreshRes.data.data.access_token;
          const newRefresh = refreshRes.data.data.refresh_token;

          localStorage.setItem("access_token", newAccess);
          localStorage.setItem("refresh_token", newRefresh);
          setAccessToken(newAccess);

          const retryMe = await axios.get(`${API_URL}/users/me`, {
            headers: { Authorization: `Bearer ${newAccess}` },
          });
          setUser(retryMe.data.data);
        } catch {
          clearSession();
        }
      }
    },
    [clearSession]
  );

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("access_token");
      if (storedToken) {
        await fetchCurrentUser(storedToken);
      }
      setIsLoading(false);
    };
    initAuth();
  }, [fetchCurrentUser]);

  const saveAuthToken = async (newAccess: string, newRefresh: string) => {
    localStorage.setItem("access_token", newAccess);
    localStorage.setItem("refresh_token", newRefresh);
    setAccessToken(newAccess);
    await fetchCurrentUser(newAccess);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    try {
      if (refreshToken) {
        await axios.post(`${API_URL}/auth/logout`, {
          refresh_token: refreshToken,
          mode: "json",
        });
      }
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(accessToken && user),
        isLoading,
        saveAuthToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
};