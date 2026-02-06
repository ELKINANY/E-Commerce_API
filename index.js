const express = require("express");
const app = express();
require("dotenv").config();
const DB = require("./config/DB_connection");
const globalError = require("./middlewares/error.middleware");
const apiError = require("./utils/apiError");
const PORT = process.env.PORT;
const morgan = require("morgan");
const cors = require("cors");

DB();

// Stripe webhook - must be before body parser
app.post(
  "/api/v1/payments/webhook",
  express.raw({ type: "application/json" }),
  require("./controllers/payment.controller").stripeWebhook
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`mode : ${process.env.NODE_ENV}`);
}

app.use(cors());

// Import routes
app.use("/api/v1/auth", require("./routes/auth.route"));
app.use("/api/v1/categories", require("./routes/category.route"));
app.use("/api/v1/products", require("./routes/product.route"));
app.use("/api/v1/brands", require("./routes/brand.route"));
app.use("/api/v1/wishlist", require("./routes/wishlist.route"));
app.use("/api/v1/cart", require("./routes/cart.route"));
app.use("/api/v1/orders", require("./routes/order.route"));
app.use("/api/v1/payments", require("./routes/payment.route"));

app.use((req, res, next) => {
  next(new apiError(`Can't find this route: ${req.originalUrl}`, 404));
});

// Error handling middleware
app.use(globalError);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

//unhandledRejection
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  process.exit(1);
});
