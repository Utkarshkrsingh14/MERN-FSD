const ConfirmInline = ({ text, onConfirm, onCancel, disabled }) => {
  return (
    <div className="confirm-inline">
      <span>{text}</span>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onConfirm}
          disabled={disabled}
        >
          Yes
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={disabled}
        >
          No
        </button>
      </div>
    </div>
  );
};

export default ConfirmInline;