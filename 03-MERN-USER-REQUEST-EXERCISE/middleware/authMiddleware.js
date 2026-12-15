const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");
const { AppError } = require("./errorMiddleware");

// authentication: who are you?
const protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) {
      throw new AppError(401, "Not authorized, please login");
    }

    // throws JsonWebTokenError / TokenExpiredError, handled in errorMiddleware
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // always read the user from the db, don't trust anything else in the token
    const user = await User.findById(decoded.id);
    if (!user) {
      throw new AppError(401, "User no longer exists");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

// authorization: are you allowed to do this?
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, `Access denied: ${roles.join(" or ")} role required`));
    }
    next();
  };
};

const ownProfileOrAdmin = (req, res, next) => {
  const isOwnProfile = req.user._id.toString() === req.params.id;

  if (!isOwnProfile && req.user.role !== "ADMIN") {
    return next(new AppError(403, "Access denied: you can only access your own profile"));
  }
  next();
};

module.exports = { protect, authorizeRoles, ownProfileOrAdmin };
