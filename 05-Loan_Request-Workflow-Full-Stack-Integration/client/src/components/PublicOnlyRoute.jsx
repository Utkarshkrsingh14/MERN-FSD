import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Loading from "./Loading";

const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loading text="Checking session..." />;
  if (user) return <Navigate to="/dashboard" replace />;

  return children;
};

export default PublicOnlyRoute;