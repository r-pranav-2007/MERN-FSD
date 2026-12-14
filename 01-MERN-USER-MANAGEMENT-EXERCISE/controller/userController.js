const userService = require("../service/userServices");

// Express 5 passes errors from async functions to the error middleware,
// so try/catch is not needed here

const userNotFound = (res) => {
  res.status(404);
  throw new Error("User not found");
};

const addUser = async (req, res) => {
  const user = await userService.addUser(req.body);
  res.status(201).json({ message: "User added", user });
};

const getAllUsers = async (req, res) => {
  const users = await userService.getAllUsers();
  res.json(users);
};

const getAUser = async (req, res) => {
  const user = await userService.getAUser(req.params.id);
  if (!user) userNotFound(res);
  res.json(user);
};

const updateUser = async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body || {});
  if (!user) userNotFound(res);
  res.json({ message: "User updated", user });
};

const deleteUser = async (req, res) => {
  const user = await userService.deleteUser(req.params.id);
  if (!user) userNotFound(res);
  res.json({ message: "User deleted" });
};

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };
