// service/userServices.js
const mongoose = require("mongoose");
const User = require("../model/userSchema");
const { createAppError } = require("./authServices");

const ensureValidId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createAppError(400, "Invalid user id");
  }
};

const getAllUsers = async () => {
  return User.find();
};

const getUserById = async (id) => {
  ensureValidId(id);
  const user = await User.findById(id);
  if (!user) {
    throw createAppError(404, "User not found");
  }
  return user;
};

const updateUserById = async (id, payload, requesterRole) => {
  ensureValidId(id);

  if (!payload || Object.keys(payload).length === 0) {
    throw createAppError(400, "No fields provided to update");
  }

  if (Object.prototype.hasOwnProperty.call(payload, "role") && requesterRole !== "ADMIN") {
    throw createAppError(403, "Only ADMIN can change a role");
  }

  const user = await User.findById(id).select("+password");
  if (!user) {
    throw createAppError(404, "User not found");
  }

  const allowedFields = ["name", "email", "password", "age", "role"];
  for (const key of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      if (key === "role" && requesterRole !== "ADMIN") {
        throw createAppError(403, "Only ADMIN can change a role");
      }
      user[key] = payload[key];
    }
  }

  await user.save();
  return User.findById(user._id);
};

const deleteUserById = async (id) => {
  ensureValidId(id);
  const deleted = await User.findByIdAndDelete(id);
  if (!deleted) {
    throw createAppError(404, "User not found");
  }
  return deleted;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
};