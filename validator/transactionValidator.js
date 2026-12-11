const { body } = require("express-validator");

const createTransactionValidation = [
  body("type")
    .trim()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  body("category")
    .isString()
    .withMessage("Category must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty"),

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
    .withMessage("Amount must be greater than 0"),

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
    .isString()
    .withMessage("Category must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty"),

  body("amount")
    .optional()
    .custom((value) => {
      return (
        typeof value === "number" ||
        typeof value === "string"
      );
    })
    .withMessage("Amount must be a number or numeric string")
    .bail()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than 0"),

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
