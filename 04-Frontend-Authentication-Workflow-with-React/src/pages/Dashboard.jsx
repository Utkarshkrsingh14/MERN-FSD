

import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout, reloadProfile } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReload = async () => {
    try {
      setLoading(true);
      await reloadProfile();
      setMessage("Profile refreshed successfully.");
    } catch {
      setMessage("Unable to refresh profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch {
      setMessage("Logout failed. Please try again.");
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <h1>
          {user?.role === "ADMIN" ? "Admin Dashboard" : "Customer Dashboard"}
        </h1>
        <p>Welcome, {user?.name || "User"}! You are successfully logged in.</p>

        <div className="profile">
          <p><strong>Name:</strong> {user?.name || "N/A"}</p>
          <p><strong>Email:</strong> {user?.email || "N/A"}</p>
          <p><strong>Age:</strong> {user?.age ?? "N/A"}</p>
          <p><strong>Role:</strong> {user?.role || "N/A"}</p>
        </div>

        {message && <p>{message}</p>}

        <button onClick={handleReload} disabled={loading}>
          {loading ? "Refreshing..." : "Reload Profile"}
        </button>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

