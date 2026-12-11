const crypto = require("crypto");
const { readJson, writeJson } = require("../utils/fileHelper");
const FILE = "transactions";

//get all transactions

const findAll = async () => {
  const transactions = await readJson(FILE);
  return transactions;
};

//find transaction by id
const findById = async (id) => {
  const transactions = await readJson(FILE);
  return transactions.find((transaction) => transaction.id === id);
};

//create a new transaction
const create = async (data) => {
  const transactions = await readJson(FILE);
  const transcation = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  transactions.push(transcation);

  await writeJson(FILE, transactions);
  return transcation;
};

// Update a transaction

// Update a transaction
const update = async (id, changes) => {
  const transactions = await readJson(FILE);

  const transaction = transactions.find((item) => item.id === id);

  if (!transaction) {
    return null;
  }

  Object.assign(transaction, changes, {
    updatedAt: new Date().toISOString(),
  });

  await writeJson(FILE, transactions);

  return transaction;
};

// Delete a transaction
const remove = async (id) => {
  const transactions = await readJson(FILE);

  const updatedTransactions = transactions.filter(
    (transaction) => transaction.id !== id,
  );

  if (updatedTransactions.length === transactions.length) {
    return false;
  }

  await writeJson(FILE, updatedTransactions);
  return true;
};

module.exports = { findAll, findById, create, update, remove };
