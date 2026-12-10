const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");
const { ConflictError } = require("../utils/errorHelper");

// Register a new user
const registerUser = async (userData) => {
  const email = userData.email.trim().toLowerCase();

  // Check whether user already exists
  const existingUser = await userModel.findByEmail(email);

  if (existingUser) {
    throw new ConflictError("Email already exists");
  }

  // Hash password before saving
  const hashedPassword = await bcrypt.hash(userData.password, 10);

  // Create user through model
  const newUser = await userModel.create({
    name: userData.name.trim(),
    email,
    password: hashedPassword,
  });

  // Never return password hash
  const { password, ...safeUser } = newUser;

  return safeUser;
};

module.exports = { registerUser };
