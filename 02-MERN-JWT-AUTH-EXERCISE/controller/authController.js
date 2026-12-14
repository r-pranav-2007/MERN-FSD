const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");
const { AppError } = require("../middleware/errorMiddleware");

const ONE_DAY = 24 * 60 * 60 * 1000;

// same options are needed when clearing, otherwise the browser keeps the cookie
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
};

const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body || {});

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      throw new AppError(400, "Email and password are required");
    }

    const user = await authService.loginUser(email, password);
    const token = generateToken(user._id);

    res.cookie("token", token, { ...cookieOptions, maxAge: ONE_DAY });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

const getMe = (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};

module.exports = { register, login, logout, getMe };
