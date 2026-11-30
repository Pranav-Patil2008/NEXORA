export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";
  let errors;

  // CORS rejection should be a client error, not a generic 500.
  if (err.message === "CORS origin not allowed") {
    statusCode = 403;
    message = "CORS origin is not allowed";
  }

  // Common body-parser failures.
  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request payload is too large";
  }

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    errors = Object.values(err.errors).map((error) => error.message);
    message = "Validation failed";
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "resource"} identifier`;
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    message = fields.length
      ? `A record with the same ${fields.join(", ")} already exists`
      : "A record with the same unique value already exists";
  }

  // Hide internal errors in production
  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Internal server error";
  }

  if (process.env.NODE_ENV !== "test") {
    console.error("[API ERROR]", {
      method: req.method,
      url: req.originalUrl,
      requestId: req.requestId,
      statusCode,
      message: err.message,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }

  res.status(statusCode).json({
    success: false,
    requestId: req.requestId,
    message,
    ...(errors ? { errors } : {}),
    ...(process.env.NODE_ENV !== "production" && err.code
      ? { code: err.code }
      : {}),
  });
};
