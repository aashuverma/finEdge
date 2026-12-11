
const { registerUser, loginUser } = require("../services/userService");

// Register user
const createUser = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get authenticated user session
const getSession = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Active user session",
      data: {
        userId: req.user.userId,
        email: req.user.email,
        issuedAt: req.user.iat,
        expiresAt: req.user.exp,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createUser, login, getSession,};
