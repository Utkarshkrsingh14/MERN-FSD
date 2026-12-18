import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { createRequestApi } from "../api/requestApi";
import Message from "../components/Message";
import { LOAN_TYPES, validateRequestForm, extractApiError } from "../utils/validators";

const RequestNewPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    loanType: "HOME",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });
  const [actionState, setActionState] = useState("idle");
  const [errorState, setErrorState] = useState({ message: "", errors: [] });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorState({ message: "", errors: [] });

    const clientErrors = validateRequestForm(form);
    if (clientErrors.length > 0) {
      setErrorState({ message: "Validation failed", errors: clientErrors });
      return;
    }

    setActionState("running");
    try {
      const payload = {
        loanType: form.loanType,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
        purpose: form.purpose.trim(),
      };
      const res = await createRequestApi(payload);
      setActionState("done");
      navigate(`/requests/${res.data.data._id}`, {
        state: { flash: "Draft saved. Submit it when you are ready." },
      });
    } catch (err) {
      setActionState("failed");
      setErrorState(extractApiError(err));
    }
  };

  return (
    <div className="card">
      <div className="header-row">
        <h2>New Loan Request</h2>
        <Link to="/requests" className="btn btn-secondary">
          Back to Requests
        </Link>
      </div>

      <Message type="error" message={errorState.message} errors={errorState.errors} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="loanType">Loan Type</label>
          <select
            id="loanType"
            name="loanType"
            className="form-control"
            value={form.loanType}
            onChange={handleChange}
          >
            {LOAN_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount (10,000 - 10,000,000)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            className="form-control"
            value={form.amount}
            onChange={handleChange}
            placeholder="e.g. 500000"
          />
        </div>

        <div className="form-group">
          <label htmlFor="tenureMonths">Tenure in Months (6 - 360)</label>
          <input
            id="tenureMonths"
            name="tenureMonths"
            type="number"
            className="form-control"
            value={form.tenureMonths}
            onChange={handleChange}
            placeholder="e.g. 24"
          />
        </div>

        <div className="form-group">
          <label htmlFor="purpose">Purpose (10 - 200 characters)</label>
          <textarea
            id="purpose"
            name="purpose"
            rows="3"
            className="form-control"
            value={form.purpose}
            onChange={handleChange}
            placeholder="Describe the purpose of your loan..."
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={actionState === "running"}
        >
          {actionState === "running" ? "Saving..." : "Save as draft"}
        </button>
      </form>
    </div>
  );
};

export default RequestNewPage;