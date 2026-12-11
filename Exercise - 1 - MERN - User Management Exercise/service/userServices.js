const User = require("../model/userSchema");

const addUser = (data) => {
  const user = new User(data);
  return user.save();
};

const getAllUsers = () => User.find();

const getAUser = (id) => User.findById(id);

// using save() here so the schema validations run on update too
const updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) return null;

  user.set(data);
  return user.save();
};

const deleteUser = (id) => User.findByIdAndDelete(id);

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };
