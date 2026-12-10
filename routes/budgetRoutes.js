const express = require("express");

const {
  addBudget,
  listBudgets,
  getBudget,
} = require("../controllers/budgetController");

const router = express.Router();

// Create budget
router.post("/", addBudget);

// Get all budgets
router.get("/", listBudgets);

// Get budget by ID
router.get("/:id", getBudget);

module.exports = router;
