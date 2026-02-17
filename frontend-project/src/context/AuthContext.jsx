import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../config/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      try {
        // Restore login state from the backend session cookie on refresh.
        await api.get("/auth/session");
        setIsAuthenticated(true);
      } catch (_error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, setIsAuthenticated, loading }),
    [isAuthenticated, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
