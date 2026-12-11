const request = require("supertest");
const app = require("../../app");

const {
  setupTestEnvironment
} = require("../helpers/testSetup");

setupTestEnvironment();

describe("Transaction Edge Cases", () => {

  const validTransaction = {
    type: "expense",
    category: "Food",
    amount: 250,
    description: "Lunch",
    date: "2026-12-10"
  };

  describe("Transaction Timestamps", () => {

    test("Should return a valid createdAt timestamp", async () => {
      const response = await request(app)
        .post("/transactions")
        .send(validTransaction);

      expect(response.statusCode).toBe(201);

      const transaction = response.body.data;

      expect(transaction).toHaveProperty("createdAt");

      expect(typeof transaction.createdAt).toBe("string");

      expect(
        Number.isNaN(Date.parse(transaction.createdAt))
      ).toBe(false);
    });

    test("Should persist createdAt in storage", async () => {
      const created = await request(app)
        .post("/transactions")
        .send(validTransaction);

      expect(created.statusCode).toBe(201);

      const id = created.body.data.id;

      const response = await request(app)
        .get(`/transactions/${id}`);

      expect(response.statusCode).toBe(200);

      expect(response.body.data)
        .toHaveProperty("createdAt");

      expect(response.body.data.createdAt)
        .toBe(created.body.data.createdAt);
    });

    test("Should return updatedAt after updating a transaction", async () => {
      const created = await request(app)
        .post("/transactions")
        .send(validTransaction);

      expect(created.statusCode).toBe(201);

      const id = created.body.data.id;

      const response = await request(app)
        .patch(`/transactions/${id}`)
        .send({ amount: 500 });

      expect(response.statusCode).toBe(200);

      expect(response.body.data.amount).toBe(500);

      expect(response.body.data)
        .toHaveProperty("updatedAt");

      expect(typeof response.body.data.updatedAt)
        .toBe("string");

      expect(
        Number.isNaN(Date.parse(response.body.data.updatedAt))
      ).toBe(false);
    });

    test("Should preserve createdAt when updating a transaction", async () => {
  const created = await request(app)
    .post("/transactions")
    .send(validTransaction);

  expect(created.statusCode).toBe(201);
  expect(typeof created.body.data.createdAt).toBe("string");

  const { id, createdAt } = created.body.data;

  const updated = await request(app)
    .patch(`/transactions/${id}`)
    .send({ amount: 750 });

  expect(updated.statusCode).toBe(200);
  expect(updated.body.data.createdAt).toBe(createdAt);
});

test("Should generate createdAt at the time of creation", async () => {
  const beforeCreation = Date.now();

  const response = await request(app)
    .post("/transactions")
    .send(validTransaction);

  const afterCreation = Date.now();

  expect(response.statusCode).toBe(201);

  const timestamp = Date.parse(response.body.data.createdAt);

  expect(timestamp).toBeGreaterThanOrEqual(beforeCreation);
  expect(timestamp).toBeLessThanOrEqual(afterCreation);
});

  });
});