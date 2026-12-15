const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const getAllUsers = () => User.find().sort({ createdAt: 1 });

const getUserById = (id) => User.findById(id);

// requests go first, so we never leave requests that point to nobody
const deleteUserAndRequests = async (id) => {
  const result = await Request.deleteMany({ user: id });
  await User.findByIdAndDelete(id);
  return result.deletedCount;
};

module.exports = { getAllUsers, getUserById, deleteUserAndRequests };
