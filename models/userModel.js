const crypto = require("crypto");
const { readJson, writeJson } = require("../utils/fileHelper");

const FILE = "users";

// Find user by email
const findByEmail = async (email) => {
  const users = await readJson(FILE);

  return users.find((user) => user.email === email);
};

// Create a new user
const create = async (data) => {
  const users = await readJson(FILE);

  const user = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: new Date().toISOString(),
  };

  users.push(user);

  await writeJson(FILE, users);

  return user;
};

module.exports = { findByEmail, create };
