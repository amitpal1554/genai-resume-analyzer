import { createContext, useState, useEffect } from "react";
import { getMe } from "./services/auth.api.js";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize user on app mount by checking if there's an existing session
  useEffect(() => {
    let current = true;

    async function initializeAuth() {
      try {
        const data = await getMe();
        if (current) setUser(data?.user ?? null);
      } catch (error) {
        if (current) {
          console.error("Auth initialization failed:", error);
          setUser(null);
        }
      } finally {
        if (current) setLoading(false);
      }
    }

    initializeAuth();
    return () => { current = false; };
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
