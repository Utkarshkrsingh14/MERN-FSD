import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

const DashboardPage = () => {
  const { user, logout, reloadProfile } = useAuth();
  const [reloadState, setReloadState] = useState("idle");
  const [feedback, setFeedback] = useState("");

  const handleReload = async () => {
    setFeedback("");
    setReloadState("running");
    await reloadProfile();
    setReloadState("done");
    setFeedback("Profile reloaded.");
  };

  return (
    <div className="card">
      <h1>
        {user.role === "ADMIN"
          ? "Bank Staff Dashboard"
          : "Customer Loan Portal"}
      </h1>

      {feedback && <Message type="success" message={feedback} />}

      <div className="detail-grid">
        <div className="detail-item">
          <label>Name</label>
          <p>{user.name}</p>
        </div>
        <div className="detail-item">
          <label>Email</label>
          <p>{user.email}</p>
        </div>
        <div className="detail-item">
          <label>Age</label>
          <p>{user.age}</p>
        </div>
        <div className="detail-item">
          <label>Role</label>
          <p>{user.role}</p>
        </div>
      </div>

      <div className="btn-group" style={{ marginTop: "1.5rem" }}>
        <Link to="/requests" className="btn btn-primary">
          {user.role === "ADMIN" ? "All Requests" : "My Requests"}
        </Link>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReload}
          disabled={reloadState === "running"}
        >
          {reloadState === "running" ? "Reloading..." : "Reload profile"}
        </button>
        <button type="button" className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default DashboardPage;