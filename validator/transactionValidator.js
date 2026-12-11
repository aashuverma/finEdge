
const { body } = require("express-validator");

const transactionType = () =>
  body("type")
    .isString()
    .withMessage("Type must be a string")
    .bail()
    .trim()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense");

const transactionCategory = () =>
  body("category")
    .isString()
    .withMessage("Category must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty");

const transactionAmount = () =>
  body("amount")
    .custom((value) => {
      return (
        typeof value === "number" ||
        typeof value === "string"
      );
    })
    .withMessage("Amount must be a number or numeric string")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than 0")
    .bail()
    .custom((value) => Number.isFinite(Number(value)))
    .withMessage("Amount must be a finite number");

const transactionDate = () =>
  body("date")
    .isString()
    .withMessage("Date must be a string")
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must be in YYYY-MM-DD format")
    .bail()
    .isISO8601({ strict: true })
    .withMessage("Please enter a valid calendar date");

const transactionDescription = () =>
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string");

const createTransactionValidation = [
  transactionType(),
  transactionCategory(),
  transactionAmount(),
  transactionDate(),
  transactionDescription(),
];

const updateTransactionValidation = [
  transactionType().optional(),
  transactionCategory().optional(),
  transactionAmount().optional(),
  transactionDate().optional(),
  transactionDescription(),
];

module.exports = {
  createTransactionValidation,
  updateTransactionValidation,
};
