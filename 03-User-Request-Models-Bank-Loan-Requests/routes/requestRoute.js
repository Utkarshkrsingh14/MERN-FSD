const express = require("express");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editRequest,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("USER"), createRequest);
router.get("/my", authorizeRoles("USER"), getMyRequests);
router.get("/", authorizeRoles("ADMIN"), getAllRequests);
router.get("/:id", getRequestById);
router.patch("/:id", editRequest);
router.patch("/:id/cancel", cancelRequest);
router.patch("/:id/status", authorizeRoles("ADMIN"), decideRequest);

module.exports = router;
