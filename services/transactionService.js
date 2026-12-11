
const transactionModel = require("../models/transcationModel");
const { NotFoundError, ValidationError } = require("../utils/errorHelper");
const { getCache, setCache, clearCache } = require("../utils/cache");

// Round financial results to two decimal places
const roundAmount = (amount) => {
  return Number(amount.toFixed(2));
};

// Validate transaction amounts
const isValidAmount = (amount) => {
  return (
    (typeof amount === "number" ||
      typeof amount === "string") &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0
  );
};

// Create a transaction
const createTransaction = async (data) => {
  if (!["income", "expense"].includes(data.type)) {
    throw new ValidationError("Type must be income or expense");
  }

  if (!isValidAmount(data.amount)) {
    throw new ValidationError("Amount must be greater than zero");
  }

  const transaction = await transactionModel.create({
    type: data.type,
    category: data.category.trim(),
    amount: Number(data.amount),
    description: data.description?.trim() || "",
    date: data.date,
  });

  clearCache();

  return transaction;
};

// Get all transactions
const getTransactions = async () => {
  return transactionModel.findAll();
};

// Get one transaction by ID
const getTransactionById = async (id) => {
  const transaction = await transactionModel.findById(id);

  if (!transaction) {
    throw new NotFoundError("Transaction not found");
  }

  return transaction;
};

// Update a transaction
const updateTransaction = async (id, data) => {
  const allowedFields = [
    "type",
    "category",
    "amount",
    "description",
    "date",
  ];

  const changes = {};

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      changes[field] = data[field];
    }
  });

  if (Object.keys(changes).length === 0) {
    throw new ValidationError(
      "At least one valid transaction field must be provided"
    );
  }

  if (
    changes.type !== undefined &&
    !["income", "expense"].includes(changes.type)
  ) {
    throw new ValidationError("Type must be income or expense");
  }

  if (changes.amount !== undefined) {
    if (!isValidAmount(changes.amount)) {
      throw new ValidationError("Amount must be greater than zero");
    }

    changes.amount = Number(changes.amount);
  }

  if (changes.category !== undefined) {
    changes.category = changes.category.trim();
  }

  if (changes.description !== undefined) {
    changes.description = changes.description.trim();
  }

  const updatedTransaction = await transactionModel.update(
    id,
    changes
  );

  if (!updatedTransaction) {
    throw new NotFoundError("Transaction not found");
  }

  clearCache();

  return updatedTransaction;
};

// Delete a transaction
const deleteTransaction = async (id) => {
  const deleted = await transactionModel.remove(id);

  if (!deleted) {
    throw new NotFoundError("Transaction not found");
  }

  clearCache();

  return true;
};

// Get financial summary
const getSummary = async () => {
  const cachedSummary = getCache("summary");

  if (cachedSummary) {
    return cachedSummary;
  }

  const transactions = await transactionModel.findAll();

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((transaction) => {
    const amount = Number(transaction.amount);

    if (transaction.type === "income") {
      totalIncome += amount;
    } else if (transaction.type === "expense") {
      totalExpense += amount;
    }
  });

  const summary = {
    totalIncome: roundAmount(totalIncome),
    totalExpense: roundAmount(totalExpense),
    balance: roundAmount(totalIncome - totalExpense),
  };

  setCache("summary", summary);

  return summary;
};

// Get transaction analytics
const getAnalytics = async (filters = {}) => {
  let transactions = await transactionModel.findAll();

  // Apply filters
  transactions = transactions.filter((item) => {
    const date = item.date.slice(0, 10);

    if (filters.type && item.type !== filters.type) {
      return false;
    }

    if (filters.startDate && date < filters.startDate) {
      return false;
    }

    if (filters.endDate && date > filters.endDate) {
      return false;
    }

    return true;
  });

  // Null-prototype objects prevent special category key collisions
  const categoryTotals = Object.create(null);
  const monthlyTrends = Object.create(null);

  transactions.forEach((item) => {
    const amount = Number(item.amount);
    const month = item.date.slice(0, 7);

    // Category-wise totals
    if (!categoryTotals[item.category]) {
      categoryTotals[item.category] = {
        income: 0,
        expense: 0,
      };
    }

    categoryTotals[item.category][item.type] += amount;

    // Monthly trends
    if (!monthlyTrends[month]) {
      monthlyTrends[month] = {
        income: 0,
        expense: 0,
      };
    }

    monthlyTrends[month][item.type] += amount;
  });

  // Round category totals
  Object.values(categoryTotals).forEach((category) => {
    category.income = roundAmount(category.income);
    category.expense = roundAmount(category.expense);
  });

  // Round monthly totals
  Object.values(monthlyTrends).forEach((month) => {
    month.income = roundAmount(month.income);
    month.expense = roundAmount(month.expense);
  });

  return {
    totalTransactions: transactions.length,
    categoryTotals,
    monthlyTrends,
  };
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getAnalytics,
};
