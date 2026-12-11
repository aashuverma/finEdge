const transactionModel = require("../models/transcationModel");
const { NotFoundError, ValidationError } = require("../utils/errorHelper");
const { getCache, setCache, clearCache } = require("../utils/cache");
// Create a transaction
const createTransaction = async (data) => {
  if (!["income", "expense"].includes(data.type)) {
    throw new ValidationError("Type must be income or expense");
  }

  if (!Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0) {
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
  const allowedFields = ["type", "category", "amount", "description", "date"];

  const changes = {};

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      changes[field] = data[field];
    }
  });

  // Reject empty updates or updates containing only unsupported fields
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

  if (
    changes.amount !== undefined &&
    (!Number.isFinite(Number(changes.amount)) || Number(changes.amount) <= 0)
  ) {
    throw new ValidationError("Amount must be greater than zero");
  }

  if (changes.amount !== undefined) {
    changes.amount = Number(changes.amount);
  }

  if (changes.category !== undefined) {
    changes.category = changes.category.trim();
  }

  if (changes.description !== undefined) {
    changes.description = changes.description.trim();
  }

  const updatedTransaction = await transactionModel.update(id, changes);

  if (!updatedTransaction) {
    throw new NotFoundError("Transaction not found");
  }

  clearCache();
  return updatedTransaction;
};;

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
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else if (transaction.type === "expense") {
      totalExpense += transaction.amount;
    }
  });

  const summary = {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };

  setCache("summary", summary);

  return summary;
};

const getAnalytics = async (filters = {}) => {
  let transactions = await transactionModel.findAll();

  // Filter by transaction type
  if (filters.type) {
    transactions = transactions.filter((item) => item.type === filters.type);
  }

  // Filter by start date
  if (filters.startDate) {
    transactions = transactions.filter(
      (item) => item.date >= filters.startDate,
    );
  }

  // Filter by end date
  if (filters.endDate) {
    transactions = transactions.filter((item) => item.date <= filters.endDate);
  }

  // Category-wise totals
  const categoryTotals = {};

  transactions.forEach((item) => {
    if (!categoryTotals[item.category]) {
      categoryTotals[item.category] = {
        income: 0,
        expense: 0,
      };
    }

    categoryTotals[item.category][item.type] += Number(item.amount);
  });

  // Monthly trends
  const monthlyTrends = {};

  transactions.forEach((item) => {
    const month = item.date.slice(0, 7);

    if (!monthlyTrends[month]) {
      monthlyTrends[month] = {
        income: 0,
        expense: 0,
      };
    }

    monthlyTrends[month][item.type] += Number(item.amount);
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
