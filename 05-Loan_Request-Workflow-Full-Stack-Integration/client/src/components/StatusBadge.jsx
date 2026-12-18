const StatusBadge = ({ status }) => {
  const lower = (status || "").toLowerCase();
  return <span className={`badge badge-${lower}`}>{status}</span>;
};

export default StatusBadge;