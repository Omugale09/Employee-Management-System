
import React, {
  createContext,
  useContext,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("user");

    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(false);

  // Login user
  const login = async (email, password) => {
    setLoading(true);

    try {
      const response = await api.post(
        "/api/v1/auth/login",
        {
          email,
          password,
        }
      );

      const { access_token, user: userData } = response.data;

      sessionStorage.setItem("access_token", access_token);
      sessionStorage.setItem("user", JSON.stringify(userData));

      setUser(userData);

      return userData;
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");

    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth() {
  return useContext(AuthContext);
}
