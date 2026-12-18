import { useAuth } from "../context/AuthContext";
import NotAllowedPage from "../pages/NotAllowedPage";

const RoleRoute = ({ allowedRole, children }) => {
  const { user } = useAuth();

  if (!user || user.role !== allowedRole) {
    return <NotAllowedPage />;
  }

  return children;
};

export default RoleRoute;