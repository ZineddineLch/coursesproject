import { ApiError } from "../utils/apiError.js";

export function errorHandler(err, req, res, next) {
  let error = err;

  // If error is not an instance of ApiError, wrap it
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, err.errors || [], err.stack);
  }

  // Log error in development
  if (process.env.NODE_ENV === "development") {
    console.error(err);
  }

  const response = {
    statusCode: error.statusCode,
    success: error.success,
    message: error.message,
    errors: error.errors,
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {}),
  };

  return res.status(error.statusCode).json(response);
}
