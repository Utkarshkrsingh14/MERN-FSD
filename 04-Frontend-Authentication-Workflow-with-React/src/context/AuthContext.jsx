
import { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import {
  registerUser,
  loginUser,
  getProfile,
  logoutUser,
} from "../api/authApi";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [sessionMessage, setSessionMessage] = useState("");

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const res = await getProfile({ skipAuthRefresh: true });
        const data = res.data.data;
        setUser(data?.user ?? data);
        setStatus("authenticated");
      } catch {
        setUser(null);
        setStatus("guest");
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    const interceptor = axiosClient.interceptors.response.use(
      (response) => response,
      (error) => {
        const url = error.config?.url || "";
        const excluded =
          error.config?.skipAuthRefresh ||
          url.includes("/auth/login") ||
          url.includes("/auth/register");

        if (error.response?.status === 401 && !excluded) {
          setUser(null);
          setStatus("guest");
          setSessionMessage("Session expired. Please log in again.");
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axiosClient.interceptors.response.eject(interceptor);
    };
  }, []);

  const register = (data) => registerUser(data);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    const data = res.data.data;
    setUser(data?.user ?? data);
    setStatus("authenticated");
    setSessionMessage("");
    return res;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setStatus("guest");
      setSessionMessage("");
    }
  };

  const reloadProfile = async () => {
    const res = await getProfile();
    const data = res.data.data;
    setUser(data?.user ?? data);
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        sessionMessage,
        setSessionMessage,
        register,
        login,
        logout,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
