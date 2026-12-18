const jwt = require("jsonwebtoken");

const ONE_DAY = 24 * 60 * 60 * 1000;

// the token only carries the user id, everything else is read from the database
const generateToken = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_DAY,
  });
};

module.exports = generateToken;
