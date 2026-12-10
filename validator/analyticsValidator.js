const { query } = require("express-validator");

const analyticsValidation = [
  query("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid date"),

  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid date"),

  query("endDate").custom((endDate, { req }) => {
    if (
      endDate &&
      req.query.startDate &&
      new Date(endDate) < new Date(req.query.startDate)
    ) {
      throw new Error("End date must be after or equal to start date");
    }

    return true;
  }),
];

module.exports = { analyticsValidation };
