// routes/userRoute.js
const express = require("express");
const {
  fetchAllUsers,
  fetchUserById,
  patchUserById,
  removeUserById,
} = require("../controller/userController");
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, authorizeRoles("ADMIN"), fetchAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, fetchUserById);
router.patch("/:id", protect, ownProfileOrAdmin, patchUserById);
router.delete("/:id", protect, authorizeRoles("ADMIN"), removeUserById);

module.exports = router;