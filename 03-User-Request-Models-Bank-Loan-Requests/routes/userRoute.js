const express = require("express");
const {
  getAllUsers,
  getUserById,
  getUserRequests,
  deleteUserById,
} = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("ADMIN"));

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.get("/:id/requests", getUserRequests);
router.delete("/:id", deleteUserById);

module.exports = router;
