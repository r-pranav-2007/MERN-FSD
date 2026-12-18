const User = require("../model/userSchema");
const { AppError } = require("../middleware/errorMiddleware");

const registerUser = async (body) => {
  // only these fields come from the client, role is always USER here
  const { name, email, password, age } = body;

  if (typeof email === "string") {
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) throw new AppError(409, "Email already exists");
  }

  const user = new User({ name, email, password, age, role: "USER" });
  return user.save();
};

const loginUser = async (email, password) => {
  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
  if (!user) throw new AppError(404, "User not found with this email");

  const correct = await user.matchPassword(String(password));
  if (!correct) throw new AppError(401, "Incorrect password");

  return user;
};

module.exports = { registerUser, loginUser };
