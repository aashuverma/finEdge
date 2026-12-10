const { body } = require("express-validator");

const createTransactionValidation = [
  body("type")
    .trim()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  body("category").trim().notEmpty().withMessage("Category is required"),

  body("amount")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than zero"),

  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Please enter a valid date"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),
];

const updateTransactionValidation = [
  body("type")
    .optional()
    .trim()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty"),

  body("amount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than zero"),

  body("date").optional().isISO8601().withMessage("Please enter a valid date"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),
];

module.exports = {
  createTransactionValidation,
  updateTransactionValidation,
};
