// controller/userController.js
const userService = require("../service/userServices");

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const getUserRequests = async (req, res, next) => {
  try {
    const requests = await userService.getUserRequests(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

const deleteUserById = async (req, res, next) => {
  try {
    const { deletedRequests } = await userService.deleteUserById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "User and their requests deleted successfully",
      deletedRequests,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserRequests,
  deleteUserById,
};