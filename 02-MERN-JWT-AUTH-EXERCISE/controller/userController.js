// controller/userController.js
const {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} = require("../service/userServices");

const fetchAllUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();
    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users,
    });
  } catch (error) {
    return next(error);
  }
};

const fetchUserById = async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const patchUserById = async (req, res, next) => {
  try {
    const updatedUser = await updateUserById(
      req.params.id,
      req.body,
      req.user.role
    );
    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    return next(error);
  }
};

const removeUserById = async (req, res, next) => {
  try {
    await deleteUserById(req.params.id);
    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  fetchAllUsers,
  fetchUserById,
  patchUserById,
  removeUserById,
};