const { validationResult } = require("express-validator");
const { ValidationError } = require("../utils/errorHelper");
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const details = errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    return next(new ValidationError("Validation failed", details));
  }

  next();
};

module.exports = validateRequest;
