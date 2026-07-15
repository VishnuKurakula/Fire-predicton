// Catches errors forwarded via next(err) from asyncHandler and multer,
// and returns a consistent JSON error shape to the frontend.
const errorHandler = (err, req, res, next) => {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate value: this email is already registered";
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
