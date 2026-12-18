const express = require('express');
const router = express.Router();
const {
  handleAddUser,
  handleGetAllUsers,
  handleGetAUser,
  handleUpdateUser,
  handleDeleteUser,
} = require('../controller/userController');

router.post('/', handleAddUser);
router.get('/', handleGetAllUsers);
router.get('/:id', handleGetAUser);
router.patch('/:id', handleUpdateUser);
router.delete('/:id', handleDeleteUser);

module.exports = router;   