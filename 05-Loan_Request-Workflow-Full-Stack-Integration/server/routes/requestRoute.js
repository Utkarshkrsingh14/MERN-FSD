const express = require("express");
const router = express.Router();
const { protect, requireRole } = require("../middleware/authMiddleware");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");

router.use(protect);

// /my MUST be defined before /:id
router.post("/", requireRole("USER"), createRequest);
router.get("/my", requireRole("USER"), getMyRequests);
router.get("/", requireRole("ADMIN"), getAllRequests);

router.get("/:id", getRequestById);
router.patch("/:id", editRequest);
router.patch("/:id/submit", submitRequest);
router.delete("/:id", discardRequest);
router.patch("/:id/cancel", cancelRequest);
router.patch("/:id/status", requireRole("ADMIN"), decideRequest);

module.exports = router;