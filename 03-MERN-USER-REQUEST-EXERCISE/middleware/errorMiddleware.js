// lets us throw errors with our own status code, e.g. new AppError(403, "...")
class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;
  let errors;

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) =>
      e.name === "CastError" ? `${e.path} has an invalid value` : e.message
    );
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid user id";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  } else if (err.type === "entity.parse.failed") {
    // broken JSON in the request body
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (statusCode === 500) {
    console.error(err);
    message = "Internal server error";
  }

  const response = { success: false, message };
  if (errors) response.errors = errors;

  res.status(statusCode).json(response);
};

module.exports = { AppError, notFound, errorHandler };
