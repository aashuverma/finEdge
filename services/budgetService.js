const budgetModel = require("../models/budgetModel");
const { ValidationError, NotFoundError } = require("../utils/errorHelper");

// Create a budget
const createBudget = async (data) => {
  if (!/^\d{4}-\d{2}$/.test(data.month)) {
    throw new ValidationError("Month must be in YYYY-MM format");
  }

  if (
    !Number.isFinite(Number(data.monthlyGoal)) ||
    Number(data.monthlyGoal) <= 0
  ) {
    throw new ValidationError("Monthly goal must be greater than zero");
  }

  if (
    !Number.isFinite(Number(data.savingsTarget)) ||
    Number(data.savingsTarget) < 0
  ) {
    throw new ValidationError("Savings target cannot be negative");
  }

  return budgetModel.create(data);
};

// Get all budgets
const getBudgets = async () => {
  return budgetModel.findAll();
};

// Get one budget
const getBudgetById = async (id) => {
  const budget = await budgetModel.findById(id);

  if (!budget) {
    throw new NotFoundError("Budget not found");
  }

  return budget;
};

module.exports = {
  createBudget,
  getBudgets,
  getBudgetById,
};