
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");
const { ConflictError, UnauthorizedError,} = require("../utils/errorHelper");

// Register a new user
const registerUser = async (userData) => {
  const email = userData.email.trim().toLowerCase();

  const existingUser = await userModel.findByEmail(email);

  if (existingUser) {
    throw new ConflictError("Email already exists");
  }

  const hashedPassword = await bcrypt.hash(userData.password, 10);

  const newUser = await userModel.create({
    name: userData.name.trim(),
    email,
    password: hashedPassword,
  });

  const { password, ...safeUser } = newUser;

  return safeUser;
};

// Login an existing user
const loginUser = async (userData) => {
  const email = userData.email.trim().toLowerCase();

  const user = await userModel.findByEmail(email);

  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare( userData.password, user.password );

  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  // Generate JWT access token
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );

  const { password, ...safeUser } = user;

  return { user: safeUser, token,};
};

module.exports = { registerUser, loginUser, };
