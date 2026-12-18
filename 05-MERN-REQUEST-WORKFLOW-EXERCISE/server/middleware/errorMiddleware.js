// an error that already knows which status code to send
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
      e.name === "CastError" ? `${e.path} must be a valid ${e.kind.toLowerCase()}` : e.message
    );
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already exists";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired, please login again";
  } else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  } else if (statusCode === 500) {
    console.error(err);
    message = "Internal server error";
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;

  res.status(statusCode).json(body);
};

module.exports = { AppError, notFound, errorHandler };
