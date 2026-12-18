import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { getMeApi, loginApi, registerApi, logoutApi } from "../api/authApi";
import { setUnauthorizedHandler } from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState("");
  const navigate = useNavigate();

  const handleSessionExpired = useCallback(
    (msg) => {
      setUser(null);
      setSessionMessage(msg || "Session expired, please login again");
      navigate("/login", { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    setUnauthorizedHandler(handleSessionExpired);
  }, [handleSessionExpired]);

  const fetchMe = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMeApi();
      setUser(res.data.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const res = await loginApi(credentials);
    setUser(res.data.data);
    setSessionMessage("");
    return res.data;
  };

  const register = async (payload) => {
    const res = await registerApi(payload);
    setUser(res.data.data);
    setSessionMessage("");
    return res.data;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      setSessionMessage("");
      navigate("/login", { replace: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionMessage,
        setSessionMessage,
        login,
        register,
        logout,
        reloadProfile: fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);