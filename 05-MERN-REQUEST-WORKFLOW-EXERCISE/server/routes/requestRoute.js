const express = require("express");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequest,
  editRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, allowRole } = require("../middleware/authMiddleware");

const router = express.Router();

// every request route needs a login
router.use(protect);

router.post("/", allowRole("USER"), createRequest);
router.get("/", allowRole("ADMIN"), getAllRequests);

// /my has to come before /:id, otherwise "my" is read as an id
router.get("/my", allowRole("USER"), getMyRequests);

router.get("/:id", getRequest);
router.patch("/:id", editRequest);
router.delete("/:id", discardRequest);
router.patch("/:id/submit", submitRequest);
router.patch("/:id/cancel", cancelRequest);
router.patch("/:id/status", allowRole("ADMIN"), decideRequest);

module.exports = router;
