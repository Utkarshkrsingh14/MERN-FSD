import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { getMyRequestsApi, getAllRequestsApi } from "../api/requestApi";
import StatusBadge from "../components/StatusBadge";
import Loading from "../components/Loading";
import Message from "../components/Message";
import { extractApiError } from "../utils/validators";

const USER_STATUSES = ["ALL", "DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];
const ADMIN_STATUSES = ["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const RequestsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState({ message: "", errors: [] });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [flashMessage, setFlashMessage] = useState(location.state?.flash || "");

  const isAdmin = user.role === "ADMIN";
  const filterOptions = isAdmin ? ADMIN_STATUSES : USER_STATUSES;

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setErrorState({ message: "", errors: [] });
    try {
      const res = isAdmin ? await getAllRequestsApi() : await getMyRequestsApi();
      setRequests(res.data.data || []);
    } catch (err) {
      setErrorState(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filteredRequests =
    statusFilter === "ALL"
      ? requests
      : requests.filter((req) => req.status === statusFilter);

  return (
    <div className="card">
      <div className="header-row">
        <h2>{isAdmin ? "All Loan Requests" : "My Loan Requests"}</h2>
        {!isAdmin && (
          <Link to="/requests/new" className="btn btn-primary">
            New request
          </Link>
        )}
      </div>

      {flashMessage && (
        <Message
          type="success"
          message={flashMessage}
        />
      )}

      <Message type="error" message={errorState.message} errors={errorState.errors} />

      <div className="filter-bar">
        <label htmlFor="statusFilter" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
          Filter by Status:
        </label>
        <select
          id="statusFilter"
          className="form-control"
          style={{ width: "auto" }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            if (flashMessage) setFlashMessage("");
          }}
        >
          {filterOptions.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading text="Fetching requests..." />
      ) : filteredRequests.length === 0 ? (
        <p style={{ padding: "1.5rem 0", color: "var(--muted)" }}>No requests yet.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Loan Type</th>
                <th>Amount</th>
                <th>Tenure</th>
                {isAdmin && <th>Requester</th>}
                <th>Status</th>
                <th>Created Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr
                  key={req._id}
                  className="clickable-row"
                  onClick={() => navigate(`/requests/${req._id}`)}
                >
                  <td>{req.loanType}</td>
                  <td>₹{Number(req.amount).toLocaleString()}</td>
                  <td>{req.tenureMonths} months</td>
                  {isAdmin && (
                    <td>
                      <div>{req.user?.name}</div>
                      <small style={{ color: "var(--muted)" }}>{req.user?.email}</small>
                    </td>
                  )}
                  <td>
                    <StatusBadge status={req.status} />
                  </td>
                  <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;