const crypto = require("crypto");
const { readJson, writeJson } = require("../utils/fileHelper");

const FILE = "budgets";

// Get all budgets
const findAll = async () => {
  return readJson(FILE);
};

// Find budget by ID
const findById = async (id) => {
  const budgets = await readJson(FILE);
  return budgets.find((budget) => budget.id === id);
};

// Create a budget
const create = async (data) => {
  const budgets = await readJson(FILE);

  const budget = {
    id: crypto.randomUUID(),
    month: data.month,
    monthlyGoal: Number(data.monthlyGoal),
    savingsTarget: Number(data.savingsTarget),
    createdAt: new Date().toISOString(),
  };

  budgets.push(budget);
  await writeJson(FILE, budgets);

  return budget;
};

module.exports = {
  findAll,
  findById,
  create,
};
