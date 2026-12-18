import { Link } from "react-router";

const NotFoundPage = () => {
  return (
    <div className="card">
      <h2>404 - Page Not Found</h2>
      <p style={{ marginBottom: "1rem" }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </div>
  );
};

export default NotFoundPage;