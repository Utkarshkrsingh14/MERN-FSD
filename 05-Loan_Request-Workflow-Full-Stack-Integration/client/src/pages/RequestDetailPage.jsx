import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
  getRequestByIdApi,
  editRequestApi,
  submitRequestApi,
  discardRequestApi,
  cancelRequestApi,
  decideRequestApi,
} from "../api/requestApi";
import StatusBadge from "../components/StatusBadge";
import ConfirmInline from "../components/ConfirmInline";
import Loading from "../components/Loading";
import Message from "../components/Message";
import {
  LOAN_TYPES,
  validateRequestForm,
  validateRemarks,
  extractApiError,
} from "../utils/validators";

const RequestDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState({ message: "", errors: [] });

  // Mode: "view" | "edit" | "confirm-submit" | "confirm-discard" | "confirm-cancel" | "confirm-approve" | "confirm-reject"
  const [mode, setMode] = useState("view");
  const [actionState, setActionState] = useState("idle");
  const [feedback, setFeedback] = useState({
    type: "success",
    message: location.state?.flash || "",
    errors: [],
  });

  // Inline edit state
  const [editForm, setEditForm] = useState({
    loanType: "HOME",
    amount: "",
    tenureMonths: "",
    purpose: "",
  });

  // Admin remarks state
  const [remarks, setRemarks] = useState("");

  const fetchRequest = useCallback(async () => {
    setLoading(true);
    setFetchError({ message: "", errors: [] });
    try {
      const res = await getRequestByIdApi(id);
      const data = res.data.data;
      setRequest(data);
      setEditForm({
        loanType: data.loanType,
        amount: data.amount,
        tenureMonths: data.tenureMonths,
        purpose: data.purpose,
      });
    } catch (err) {
      setFetchError(extractApiError(err));
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  const handleActionError = async (err) => {
    setActionState("failed");
    const parsed = extractApiError(err);
    setFeedback({ type: "error", message: parsed.message, errors: parsed.errors });
    setMode("view");

    // 409 means screen is out of date -> show message, then re-fetch
    if (err.response?.status === 409) {
      await fetchRequest();
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "error", message: "", errors: [] });

    const clientErrors = validateRequestForm(editForm);
    if (clientErrors.length > 0) {
      setFeedback({ type: "error", message: "Validation failed", errors: clientErrors });
      return;
    }

    setActionState("running");
    try {
      const payload = {
        loanType: editForm.loanType,
        amount: Number(editForm.amount),
        tenureMonths: Number(editForm.tenureMonths),
        purpose: editForm.purpose.trim(),
      };
      const res = await editRequestApi(id, payload);
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", message: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleSubmitDraft = async () => {
    setFeedback({ type: "success", message: "", errors: [] });
    setActionState("running");
    try {
      const res = await submitRequestApi(id);
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", message: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleDiscardDraft = async () => {
    setFeedback({ type: "success", message: "", errors: [] });
    setActionState("running");
    try {
      await discardRequestApi(id);
      setActionState("done");
      navigate("/requests", { state: { flash: "Draft discarded." } });
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleCancelRequest = async () => {
    setFeedback({ type: "success", message: "", errors: [] });
    setActionState("running");
    try {
      const res = await cancelRequestApi(id);
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", message: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  const handleDecide = async (decisionStatus) => {
    setFeedback({ type: "error", message: "", errors: [] });

    const remarkErr = validateRemarks(remarks, decisionStatus === "REJECTED");
    if (remarkErr) {
      setFeedback({ type: "error", message: remarkErr, errors: [] });
      setMode("view");
      return;
    }

    setActionState("running");
    try {
      const payload = { status: decisionStatus };
      if (remarks.trim()) {
        payload.remarks = remarks.trim();
      }
      const res = await decideRequestApi(id, payload);
      setActionState("done");
      setMode("view");
      setFeedback({ type: "success", message: res.data.message, errors: [] });
      await fetchRequest();
    } catch (err) {
      await handleActionError(err);
    }
  };

  if (loading) return <Loading text="Loading request details..." />;

  if (fetchError.message) {
    return (
      <div className="card">
        <Message type="error" message={fetchError.message} errors={fetchError.errors} />
        <Link to="/requests" className="btn btn-secondary">
          Back to Requests
        </Link>
      </div>
    );
  }

  if (!request) return null;

  const isOwner = user._id === request.user?._id;
  const isAdmin = user.role === "ADMIN";
  const isBusy = actionState === "running";

  return (
    <div className="card">
      <div className="header-row">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <h2 style={{ marginBottom: 0 }}>Loan Request Details</h2>
          <StatusBadge status={request.status} />
        </div>
        <Link to="/requests" className="btn btn-secondary">
          Back to Requests
        </Link>
      </div>

      <Message
        type={feedback.type}
        message={feedback.message}
        errors={feedback.errors}
      />

      {mode === "edit" ? (
        <form onSubmit={handleSaveEdit} noValidate>
          <div className="form-group">
            <label htmlFor="edit-loanType">Loan Type</label>
            <select
              id="edit-loanType"
              className="form-control"
              value={editForm.loanType}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, loanType: e.target.value }))
              }
            >
              {LOAN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="edit-amount">Amount (10,000 - 10,000,000)</label>
            <input
              id="edit-amount"
              type="number"
              className="form-control"
              value={editForm.amount}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, amount: e.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-tenure">Tenure in Months (6 - 360)</label>
            <input
              id="edit-tenure"
              type="number"
              className="form-control"
              value={editForm.tenureMonths}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, tenureMonths: e.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-purpose">Purpose (10 - 200 characters)</label>
            <textarea
              id="edit-purpose"
              rows="3"
              className="form-control"
              value={editForm.purpose}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, purpose: e.target.value }))
              }
            />
          </div>

          <div className="btn-group">
            <button type="submit" className="btn btn-primary" disabled={isBusy}>
              {isBusy ? "Saving..." : "Save changes"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={isBusy}
              onClick={() => {
                setMode("view");
                setFeedback({ type: "success", message: "", errors: [] });
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Loan Type</label>
              <p>{request.loanType}</p>
            </div>
            <div className="detail-item">
              <label>Amount</label>
              <p>₹{Number(request.amount).toLocaleString()}</p>
            </div>
            <div className="detail-item">
              <label>Tenure</label>
              <p>{request.tenureMonths} months</p>
            </div>
            <div className="detail-item">
              <label>Requester</label>
              <p>
                {request.user?.name} ({request.user?.email})
              </p>
            </div>
            <div className="detail-item">
              <label>Created At</label>
              <p>{new Date(request.createdAt).toLocaleString()}</p>
            </div>
            {request.submittedAt && (
              <div className="detail-item">
                <label>Submitted At</label>
                <p>{new Date(request.submittedAt).toLocaleString()}</p>
              </div>
            )}
            {request.reviewedBy && (
              <div className="detail-item">
                <label>Reviewed By</label>
                <p>{request.reviewedBy.name}</p>
              </div>
            )}
            {request.reviewedAt && (
              <div className="detail-item">
                <label>Reviewed At</label>
                <p>{new Date(request.reviewedAt).toLocaleString()}</p>
              </div>
            )}
          </div>

          <div className="detail-item" style={{ marginTop: "1rem" }}>
            <label>Purpose</label>
            <p>{request.purpose}</p>
          </div>

          {request.remarks && (
            <div className="detail-item" style={{ marginTop: "1rem" }}>
              <label>Remarks</label>
              <p>{request.remarks}</p>
            </div>
          )}

          {/* OWNER (USER) + DRAFT ACTIONS */}
          {isOwner && request.status === "DRAFT" && (
            <>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isBusy}
                  onClick={() => {
                    setFeedback({ type: "success", message: "", errors: [] });
                    setMode("edit");
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={isBusy}
                  onClick={() => setMode("confirm-submit")}
                >
                  Submit
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isBusy}
                  onClick={() => setMode("confirm-discard")}
                >
                  Discard
                </button>
              </div>

              {mode === "confirm-submit" && (
                <ConfirmInline
                  text="After submitting you cannot edit. Are you sure?"
                  onConfirm={handleSubmitDraft}
                  onCancel={() => setMode("view")}
                  disabled={isBusy}
                />
              )}

              {mode === "confirm-discard" && (
                <ConfirmInline
                  text="Are you sure you want to discard this draft?"
                  onConfirm={handleDiscardDraft}
                  onCancel={() => setMode("view")}
                  disabled={isBusy}
                />
              )}
            </>
          )}

          {/* OWNER (USER) + PENDING ACTIONS */}
          {isOwner && request.status === "PENDING" && (
            <>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isBusy}
                  onClick={() => setMode("confirm-cancel")}
                >
                  Cancel Request
                </button>
              </div>

              {mode === "confirm-cancel" && (
                <ConfirmInline
                  text="Are you sure you want to cancel this request?"
                  onConfirm={handleCancelRequest}
                  onCancel={() => setMode("view")}
                  disabled={isBusy}
                />
              )}
            </>
          )}

          {/* ADMIN + PENDING ACTIONS */}
          {isAdmin && request.status === "PENDING" && (
            <div style={{ marginTop: "1.5rem", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
              <div className="form-group">
                <label htmlFor="remarks">
                  Remarks (Optional for Approve, Required for Reject, max 300 chars)
                </label>
                <textarea
                  id="remarks"
                  rows="3"
                  className="form-control"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter review remarks..."
                  disabled={isBusy}
                />
              </div>

              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={isBusy}
                  onClick={() => {
                    const remarkErr = validateRemarks(remarks, false);
                    if (remarkErr) {
                      setFeedback({ type: "error", message: remarkErr, errors: [] });
                      return;
                    }
                    setFeedback({ type: "success", message: "", errors: [] });
                    setMode("confirm-approve");
                  }}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isBusy}
                  onClick={() => {
                    const remarkErr = validateRemarks(remarks, true);
                    if (remarkErr) {
                      setFeedback({ type: "error", message: remarkErr, errors: [] });
                      return;
                    }
                    setFeedback({ type: "success", message: "", errors: [] });
                    setMode("confirm-reject");
                  }}
                >
                  Reject
                </button>
              </div>

              {mode === "confirm-approve" && (
                <ConfirmInline
                  text="Are you sure you want to approve this request?"
                  onConfirm={() => handleDecide("APPROVED")}
                  onCancel={() => setMode("view")}
                  disabled={isBusy}
                />
              )}

              {mode === "confirm-reject" && (
                <ConfirmInline
                  text="Are you sure you want to reject this request?"
                  onConfirm={() => handleDecide("REJECTED")}
                  onCancel={() => setMode("view")}
                  disabled={isBusy}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RequestDetailPage;