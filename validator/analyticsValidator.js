
const { query } = require("express-validator");

const analyticsValidation = [
  query("type")
    .optional()
    .isString()
    .withMessage("Type must be a string")
    .bail()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  query("startDate")
    .optional()
    .isString()
    .withMessage("Start date must be a string")
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Start date must be in YYYY-MM-DD format")
    .bail()
    .isISO8601({ strict: true })
    .withMessage("Start date must be a valid date"),

  query("endDate")
    .optional()
    .isString()
    .withMessage("End date must be a string")
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("End date must be in YYYY-MM-DD format")
    .bail()
    .isISO8601({ strict: true })
    .withMessage("End date must be a valid date")
    .bail()
    .custom((endDate, { req }) => {
      const startDate = req.query.startDate;

      if (
        typeof startDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(startDate) &&
        endDate < startDate
      ) {
        throw new Error(
          "End date must be after or equal to start date"
        );
      }

      return true;
    }),
];

module.exports = { analyticsValidation };
