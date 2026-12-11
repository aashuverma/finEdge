
const budgetModel = require("../models/budgetModel");
const { ValidationError, NotFoundError } = require("../utils/errorHelper");

// Validate numeric inputs without unintended type coercion
const isValidNumber = (value) => {
  if (typeof value !== "number" && typeof value !== "string") {
    return false;
  }

  if (typeof value === "string" && value.trim() === "") {
    return false;
  }

  return Number.isFinite(Number(value));
};

// Create a budget
const createBudget = async (data) => {
  if (
    typeof data.month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month)
  ) {
    throw new ValidationError("Month must be a valid month in YYYY-MM format");
  }

  if (
    !isValidNumber(data.monthlyGoal) ||
    Number(data.monthlyGoal) <= 0
  ) {
    throw new ValidationError("Monthly goal must be greater than zero");
  }

  if (
    !isValidNumber(data.savingsTarget) ||
    Number(data.savingsTarget) < 0
  ) {
    throw new ValidationError("Savings target must be a non-negative number");
  }

  return budgetModel.create({
    month: data.month,
    monthlyGoal: Number(data.monthlyGoal),
    savingsTarget: Number(data.savingsTarget),
  });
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
