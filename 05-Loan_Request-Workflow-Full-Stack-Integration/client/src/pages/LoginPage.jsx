import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import { extractApiError } from "../utils/validators";

const LoginPage = () => {
  const { login, sessionMessage, setSessionMessage } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorState, setErrorState] = useState({ message: "", errors: [] });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSessionMessage("");
    setErrorState({ message: "", errors: [] });
    setStatus("running");

    try {
      await login({ email, password });
      setStatus("done");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setStatus("failed");
      setErrorState(extractApiError(err));
    }
  };

  return (
    <div className="card auth-card">
      <h2>Login</h2>
      {sessionMessage && <Message type="error" message={sessionMessage} />}
      <Message type="error" message={errorState.message} errors={errorState.errors} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%" }}
          disabled={status === "running"}
        >
          {status === "running" ? "Logging in..." : "Login"}
        </button>
      </form>

      <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default LoginPage;