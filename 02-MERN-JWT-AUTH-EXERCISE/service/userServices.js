const User = require("../model/userSchema");

const getAllUsers = () => User.find().sort({ createdAt: 1 });

const getUserById = (id) => User.findById(id);

// load + set + save, so validation and the password hashing hook both run
const updateUser = async (id, updates) => {
  const user = await User.findById(id);
  if (!user) return null;

  user.set(updates);
  return user.save();
};

const deleteUser = (id) => User.findByIdAndDelete(id);

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
