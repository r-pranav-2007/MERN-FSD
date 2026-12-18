const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const register = async (req, res) => {
  const user = await authService.registerUser(req.body || {});
  res.status(201).json({ success: true, message: "User registered successfully", data: user });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};
  const user = await authService.loginUser(email, password);

  generateToken(res, user._id);
  // toJSON drops the password, and the token only lives in the cookie
  res.status(200).json({ success: true, message: "Login successful", data: user });
};

const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const getMe = (req, res) => {
  res.status(200).json({ success: true, message: "User fetched successfully", data: req.user });
};

module.exports = { register, login, logout, getMe };
