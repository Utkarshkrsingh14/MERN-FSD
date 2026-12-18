const Message = ({ type = "error", message, errors = [] }) => {
  if (!message && (!errors || errors.length === 0)) return null;

  return (
    <div className={`message-box ${type === "success" ? "message-success" : "message-error"}`}>
      {message && <div>{message}</div>}
      {errors && errors.length > 0 && (
        <ul>
          {errors.map((err, index) => (
            <li key={index}>{err}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Message;