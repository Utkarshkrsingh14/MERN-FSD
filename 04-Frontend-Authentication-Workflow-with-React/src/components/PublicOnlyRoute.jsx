
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function PublicOnlyRoute() {
  const { status } = useAuth();

  if (status === "loading") return <p>Checking session...</p>;

  return status === "authenticated"
    ? <Navigate to="/dashboard" replace />
    : <Outlet />;
}
