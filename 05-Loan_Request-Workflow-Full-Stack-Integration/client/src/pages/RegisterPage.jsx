import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";
import { extractApiError } from "../utils/validators";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });
  const [status, setStatus] = useState("idle");
  const [errorState, setErrorState] = useState({ message: "", errors: [] });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorState({ message: "", errors: [] });
    setStatus("running");

    try {
      await register({
        ...form,
        age: form.age === "" ? undefined : Number(form.age),
      });
      setStatus("done");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setStatus("failed");
      setErrorState(extractApiError(err));
    }
  };

  return (
    <div className="card auth-card">
      <h2>Register</h2>
      <Message type="error" message={errorState.message} errors={errorState.errors} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            name="name"
            type="text"
            className="form-control"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            className="form-control"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            className="form-control"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="age">Age (18+)</label>
          <input
            id="age"
            name="age"
            type="number"
            className="form-control"
            value={form.age}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%" }}
          disabled={status === "running"}
        >
          {status === "running" ? "Registering..." : "Register"}
        </button>
      </form>

      <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default RegisterPage;