const User = require("../model/userSchema");
const { AppError } = require("../middleware/errorMiddleware");

const registerUser = async ({ name, email, password, age }) => {
  // role is left out on purpose, so every new account is a USER
  const user = new User({ name, email, password, age });
  return user.save();
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user) {
    throw new AppError(404, "User not found with this email");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError(401, "Incorrect password");
  }

  return user;
};

module.exports = { registerUser, loginUser };
