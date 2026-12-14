const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  let status = res.statusCode === 200 ? err.status || 500 : res.statusCode;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid user id";
  } else if (err.code === 11000) {
    // duplicate key error from mongodb
    status = 409;
    message = "Email already exists";
  }

  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
