const express = require("express");

const {
  addTransaction,
  listTransactions,
  getTransaction,
  editTransaction,
  removeTransaction,
} = require("../controllers/transactionController");

const {
  createTransactionValidation,
  updateTransactionValidation,
} = require("../validator/transactionValidator");

const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

// Create transaction
router.post("/", createTransactionValidation, validateRequest, addTransaction);

// Get all transactions
router.get("/", listTransactions);

// Get transaction by ID
router.get("/:id", getTransaction);

// Update transaction
router.patch(
  "/:id",
  updateTransactionValidation,
  validateRequest,
  editTransaction,
);

// Delete transaction
router.delete("/:id", removeTransaction);

module.exports = router;
