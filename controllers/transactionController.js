const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getAnalytics,
} = require("../services/transactionService");

// POST /transactions
const addTransaction = async (req, res, next) => {
  try {
    const transaction = await createTransaction(req.body);

    res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// GET /transactions
const listTransactions = async (req, res, next) => {
  try {
    const transactions = await getTransactions();

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

// GET /transactions/:id
const getTransaction = async (req, res, next) => {
  try {
    const transaction = await getTransactionById(req.params.id);

    res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /transactions/:id
const editTransaction = async (req, res, next) => {
  try {
    const transaction = await updateTransaction(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /transactions/:id
const removeTransaction = async (req, res, next) => {
  try {
    await deleteTransaction(req.params.id);

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /summary
const summary = async (req, res, next) => {
  try {
    const data = await getSummary();

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// GET /analytics
const analytics = async (req, res, next) => {
  try {
    const data = await getAnalytics(req.query);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addTransaction,
  listTransactions,
  getTransaction,
  editTransaction,
  removeTransaction,
  summary,
  analytics,
};
