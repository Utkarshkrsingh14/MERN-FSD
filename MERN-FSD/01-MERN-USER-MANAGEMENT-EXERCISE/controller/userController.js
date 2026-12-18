const { addUser, getAllUsers, getAUser, updateUser, deleteUser } = require('../service/userService');

const handleAddUser = async (req, res, next) => {
  try {
    const user = await addUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const handleGetAllUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};

const handleGetAUser = async (req, res, next) => {
  try {
    const user = await getAUser(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const handleUpdateUser = async (req, res, next) => {
  try {
    const user = await updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const handleDeleteUser = async (req, res, next) => {
  try {
    const user = await deleteUser(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  handleAddUser,
  handleGetAllUsers,
  handleGetAUser,
  handleUpdateUser,
  handleDeleteUser,
};   