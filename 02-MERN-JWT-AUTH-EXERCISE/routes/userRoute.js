const express = require("express");
const {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
} = require("../controller/userController");
const { protect, authorizeRoles, ownProfileOrAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// order: protect (401) -> role / ownership check (403) -> controller
// there's no POST here on purpose, new users come from /api/auth/register
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, getUser);
router.patch("/:id", protect, ownProfileOrAdmin, updateUser);
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;
