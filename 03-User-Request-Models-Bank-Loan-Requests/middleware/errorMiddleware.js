// middleware/errorMiddleware.js
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.statusCode) {
    const payload = { success: false, message: err.message };
    if (err.errors) payload.errors = err.errors;
    return res.status(err.statusCode).json(payload);
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res
      .status(400)
      .json({ success: false, message: "Validation failed", errors });
  }

  if (err.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "Email already exists" });
  }

  console.error(err);
  return res
    .status(500)
    .json({ success: false, message: "Internal server error" });
};

module.exports = { errorHandler };