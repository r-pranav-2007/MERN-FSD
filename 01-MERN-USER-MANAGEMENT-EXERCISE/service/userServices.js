const User = require("../model/userSchema");

// the unique index can take a moment to build on a new database, so check first
const emailTaken = async (email, ignoreId) => {
  if (typeof email !== "string") return false;
  const found = await User.findOne({ email: email.trim().toLowerCase() });
  return Boolean(found) && String(found._id) !== String(ignoreId);
};

const duplicateEmail = () => {
  const err = new Error("Email already exists");
  err.code = 11000;
  return err;
};

const addUser = async (data) => {
  if (await emailTaken(data.email)) throw duplicateEmail();
  const user = new User(data);
  return user.save();
};

const getAllUsers = () => User.find();

const getAUser = (id) => User.findById(id);

// using save() here so the schema validations and password hashing run on update too
const updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) return null;
  if (await emailTaken(data.email, id)) throw duplicateEmail();

  user.set(data);
  return user.save();
};

const deleteUser = (id) => User.findByIdAndDelete(id);

module.exports = { addUser, getAllUsers, getAUser, updateUser, deleteUser };
