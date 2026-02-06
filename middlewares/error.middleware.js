const errorMiddleware = (err, req, res, next) => {
  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === "production") {
    sendErrorProd(err, res);
  }
};

const sendErrorDev = (err, res) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: "error",
    statusCode,
    error: err.message || "Internal Server Error",
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  res.status(statusCode).json({
    status: "error",
    error: err.message || "Internal Server Error",
  });
};

module.exports = errorMiddleware;
