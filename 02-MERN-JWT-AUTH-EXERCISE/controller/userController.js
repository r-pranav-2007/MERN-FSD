const mongoose = require("mongoose");
const userService = require("../service/userServices");
const { AppError } = require("../middleware/errorMiddleware");

const EDITABLE_FIELDS = ["name", "email", "password", "age", "role"];

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, "Invalid user id");
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();

    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const getUser = async (req, res, next) => {
  try {
    checkId(req.params.id);

    const user = await userService.getUserById(req.params.id);
    if (!user) throw new AppError(404, "User not found");

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    checkId(req.params.id);

    const body = req.body || {};

    // keep only the fields a user is allowed to change
    const updates = {};
    for (const field of EDITABLE_FIELDS) {
      if (field in body) updates[field] = body[field];
    }

    if (Object.keys(updates).length === 0) {
      throw new AppError(400, "No fields provided to update");
    }

    if ("role" in updates && req.user.role !== "ADMIN") {
      throw new AppError(403, "Only ADMIN can change a role");
    }

    const user = await userService.updateUser(req.params.id, updates);
    if (!user) throw new AppError(404, "User not found");

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    checkId(req.params.id);

    const user = await userService.deleteUser(req.params.id);
    if (!user) throw new AppError(404, "User not found");

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUser, updateUser, deleteUser };
