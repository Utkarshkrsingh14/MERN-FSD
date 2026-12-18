// middleware/errorMiddleware.js
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

const errorMiddleware = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists",
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid user id",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token expired, please login again",
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && !err.statusCode
      ? "Internal server error"
      : err.message || "Internal server error";

  const payload = {
    success: false,
    message,
  };
  if (err.errors) {
    payload.errors = err.errors;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  notFoundHandler,
  errorMiddleware,
};