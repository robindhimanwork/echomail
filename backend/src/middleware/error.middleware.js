const multer = require("multer");
const { HttpError } = require("../utils/http");

function errorMiddleware(error, req, res, next) {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ message: error.message });
  }
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  if (error) {
    return res.status(500).json({
      message: "Unexpected server error.",
      error: error.message,
    });
  }
  return next();
}

module.exports = errorMiddleware;
