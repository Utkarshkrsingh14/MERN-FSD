// service/userServices.js
const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid user id");
    err.statusCode = 400;
    throw err;
  }
};

const getAllUsers = async () => {
  return User.find().select("-password");
};

const getUserById = async (id) => {
  validateObjectId(id);
  const user = await User.findById(id).select("-password");
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const getUserRequests = async (id) => {
  validateObjectId(id);
  const user = await User.findById(id).select("_id");
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  const requests = await Request.find({ user: id });
  return requests;
};

const deleteUserById = async (id) => {
  validateObjectId(id);
  const user = await User.findById(id);
  if (!user) {
    const err = new Error("User not found");
    err.statusCode = 404;
    throw err;
  }

  if (user.role === "ADMIN") {
    const err = new Error("ADMIN account cannot be deleted");
    err.statusCode = 403;
    throw err;
  }

  const deleteResult = await Request.deleteMany({ user: id });
  await User.findByIdAndDelete(id);

  return { deletedRequests: deleteResult.deletedCount || 0 };
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserRequests,
  deleteUserById,
};