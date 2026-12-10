const {
  createBudget,
  getBudgets,
  getBudgetById,
} = require("../services/budgetService");

// Create budget
const addBudget = async (req, res, next) => {
  try {
    const budget = await createBudget(req.body);

    res.status(201).json({
      success: true,
      message: "Budget created successfully",
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};

// Get all budgets
const listBudgets = async (req, res, next) => {
  try {
    const budgets = await getBudgets();

    res.status(200).json({
      success: true,
      count: budgets.length,
      data: budgets,
    });
  } catch (error) {
    next(error);
  }
};

// Get budget by ID
const getBudget = async (req, res, next) => {
  try {
    const budget = await getBudgetById(req.params.id);

    res.status(200).json({
      success: true,
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addBudget,
  listBudgets,
  getBudget,
};
