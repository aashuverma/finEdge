
const jwt = require("jsonwebtoken");
const { UnauthorizedError } = require("../utils/errorHelper");

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(
      new UnauthorizedError("Access token is required")
    );
  }

  const parts = authHeader.trim().split(/\s+/);

  if (
    parts.length !== 2 ||
    parts[0].toLowerCase() !== "bearer" ||
    !parts[1]
  ) {
    return next(
      new UnauthorizedError("Invalid authorization format")
    );
  }

  const token = parts[1];

  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT secret is not configured"));
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    if (
      typeof decoded !== "object" ||
      !decoded.userId ||
      !decoded.email
    ) {
      return next(
        new UnauthorizedError("Invalid user session")
      );
    }

    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new UnauthorizedError("Access token has expired")
      );
    }

    return next(
      new UnauthorizedError("Invalid access token")
    );
  }
};

module.exports = authenticateToken;
