const express = require("express");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  updateRequest,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);

// keep /my above /:id, otherwise "my" is treated as an id
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);

// owner checks for these are in the controller, after the request is loaded
router.get("/:id", protect, getRequest);
router.patch("/:id", protect, updateRequest);
router.patch("/:id/cancel", protect, cancelRequest);

router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequest);

// no DELETE route, requests are cancelled and stay in the database

module.exports = router;
