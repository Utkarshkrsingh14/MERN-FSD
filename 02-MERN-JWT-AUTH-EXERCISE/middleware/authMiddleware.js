// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { createAppError } = require("../service/authServices");

const protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) {
      return next(createAppError(401, "Not authorized, please login"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(createAppError(401, "User no longer exists"));
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(createAppError(401, "Token expired, please login again"));
    }
    if (error.name === "JsonWebTokenError") {
      return next(createAppError(401, "Invalid token"));
    }
    return next(error);
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(createAppError(403, "Access denied: ADMIN role required"));
    }
    return next();
  };
};

const ownProfileOrAdmin = (req, res, next) => {
  if (!req.user) {
    return next(createAppError(401, "Not authorized, please login"));
  }
  const isOwner = String(req.user._id) === String(req.params.id);
  const isAdmin = req.user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return next(
      createAppError(403, "Access denied: you can only access your own profile")
    );
  }
  return next();
};

module.exports = {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
};