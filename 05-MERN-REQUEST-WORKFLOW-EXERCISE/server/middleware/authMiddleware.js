const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { AppError } = require("./errorMiddleware");

// step 1: is someone logged in?
const protect = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new AppError(401, "Not authorized, please login");

  // a bad or expired token throws, and errorMiddleware turns it into a 401
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError(401, "User no longer exists");

  req.user = user;
  next();
};

// step 2: is this role allowed on this route?
const allowRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    throw new AppError(403, `Access denied: ${role} role required`);
  }
  next();
};

module.exports = { protect, allowRole };
