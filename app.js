require("dotenv").config();

const express = require("express");
const errorHandler = require("./middleware/errorHandler");
const { NotFoundError } = require("./utils/errorHelper");
const { analyticsValidation } = require("./validator/analyticsValidator");
const validateRequest = require("./middleware/validateRequest");
const app = express();
const logger = require("./middleware/logger");
const userRoutes = require("./routes/userRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const { summary, analytics } = require("./controllers/transactionController");
const budgetRoutes = require("./routes/budgetRoutes");

app.use(express.json());
app.use(logger);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: "ok",
    message: "FinEdge API is running",
  });
});

app.use("/users", userRoutes);
app.use("/transactions", transactionRoutes);
app.get("/summary", summary);
app.get("/analytics", analyticsValidation, validateRequest, analytics);
app.use("/budgets", budgetRoutes);
// 404 handler — after all routes
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
});

// Global error handler — MUST be last
app.use(errorHandler);
const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
module.exports = app;
