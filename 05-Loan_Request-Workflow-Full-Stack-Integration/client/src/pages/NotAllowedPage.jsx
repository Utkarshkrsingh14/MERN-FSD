import { Link } from "react-router";

const NotAllowedPage = () => {
  return (
    <div className="card">
      <h2>Not Allowed</h2>
      <p style={{ marginBottom: "1rem" }}>
        You do not have permission to access this page.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotAllowedPage;