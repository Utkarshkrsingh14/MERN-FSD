const User = require("../model/userSchema");

const createHttpError = (statusCode, message, errors) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

const registerUser = async ({ name, email, password, age }) => {
  if (email) {
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      throw createHttpError(409, "Email already exists");
    }
  }

  const user = await User.create({
    name,
    email,
    password,
    age,
    role: "USER",
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
  };
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw createHttpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) {
    throw createHttpError(404, "User not found with this email");
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw createHttpError(401, "Incorrect password");
  }

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    age: user.age,
    role: user.role,
  };
};

module.exports = { registerUser, loginUser };