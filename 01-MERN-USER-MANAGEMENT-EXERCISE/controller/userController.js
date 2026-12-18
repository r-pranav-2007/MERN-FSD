const mongoose = require("mongoose");
const userService = require("../service/userServices");
const { AppError } = require("../middleware/errorMiddleware");

// Express 5 passes errors from async functions to the error middleware,
// so try/catch is not needed here

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, "Invalid user id");
};

const addUser = async (req, res) => {
  const user = await userService.addUser(req.body || {});
  res.status(201).json({ success: true, message: "User created successfully", data: user });
};

const getAllUsers = async (req, res) => {
  const users = await userService.getAllUsers();
  res.json({ success: true, count: users.length, data: users });
};

const getAUser = async (req, res) => {
  checkId(req.params.id);
  const user = await userService.getAUser(req.params.id);
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, data: user });
};

const updateUser = async (req, res) => {
  checkId(req.params.id);
  const updates = req.body || {};
  if (Object.keys(updates).length === 0) {
    throw new AppError(400, "No fields provided to update");
  }

  const user = await userService.updateUser(req.params.id, updates);
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, message: "User updated successfully", data: user });
};

const deleteUser = async (req, res) => {
  checkId(req.params.id);
  const user = await userService.deleteUser(req.params.id);
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, message: "User deleted successfully" });
};

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };
