// service/authServices.js
const User = require("../model/userSchema");

const createAppError = (statusCode, message, errors) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

const registerUser = async ({ name, email, password, age }) => {
  const user = await User.create({
    name,
    email,
    password,
    age,
    role: "USER", // Always force USER on public registration
  });

  const safeUser = await User.findById(user._id);
  return safeUser;
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw createAppError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
    "+password"
  );
  if (!user) {
    throw createAppError(404, "User not found with this email");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw createAppError(401, "Incorrect password");
  }

  return User.findById(user._id);
};

module.exports = {
  createAppError,
  registerUser,
  loginUser,
};