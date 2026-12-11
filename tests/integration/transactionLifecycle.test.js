const request = require("supertest");
const { randomUUID } = require("crypto");
const app = require("../../app");

const {
  setupTestEnvironment
} = require("../helpers/testSetup");

setupTestEnvironment();

const validTransaction = {
  type: "expense",
  category: "Food",
  amount: 250,
  description: "Lunch",
  date: "2026-12-10"
};

async function createTransaction(overrides = {}) {
  const response = await request(app)
    .post("/transactions")
    .send({
      ...validTransaction,
      ...overrides
    });

  expect(response.statusCode).toBe(201);

  return response.body.data;
}

describe("Nonexistent and Deleted Transactions", () => {

  test("Should reject updating a nonexistent transaction", async () => {

    const response = await request(app)
      .patch(`/transactions/${randomUUID()}`)
      .send({ amount: 500 });

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("Should reject deleting a nonexistent transaction", async () => {

    const response = await request(app)
      .delete(`/transactions/${randomUUID()}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("Should not retrieve a deleted transaction", async () => {

    const transaction = await createTransaction();

    const deleted = await request(app)
      .delete(`/transactions/${transaction.id}`);

    expect(deleted.statusCode).toBe(200);

    const response = await request(app)
      .get(`/transactions/${transaction.id}`);

    expect(response.statusCode).toBe(404);
  });

  test("Should reject deleting the same transaction twice", async () => {

    const transaction = await createTransaction();

    const firstDelete = await request(app)
      .delete(`/transactions/${transaction.id}`);

    expect(firstDelete.statusCode).toBe(200);

    const secondDelete = await request(app)
      .delete(`/transactions/${transaction.id}`);

    expect(secondDelete.statusCode).toBe(404);
  });

  test("Should reject updating a deleted transaction", async () => {

    const transaction = await createTransaction();

    const deleted = await request(app)
      .delete(`/transactions/${transaction.id}`);

    expect(deleted.statusCode).toBe(200);

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({ amount: 500 });

    expect(response.statusCode).toBe(404);
  });

});

describe("Transaction Update Behaviour", () => {

  test("Should update multiple fields together", async () => {

    const transaction = await createTransaction();

    const changes = {
      type: "income",
      category: "Freelancing",
      amount: 5000,
      description: "Project payment",
      date: "2026-12-11"
    };

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send(changes);

    expect(response.statusCode).toBe(200);

    expect(response.body.data).toMatchObject({
      ...changes,
      id: transaction.id,
      createdAt: transaction.createdAt
    });

    const stored = await request(app)
      .get(`/transactions/${transaction.id}`);

    expect(stored.statusCode).toBe(200);
    expect(stored.body.data).toEqual(response.body.data);
  });

  test("Should preserve fields not included in the update", async () => {

    const transaction = await createTransaction();

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({ amount: 500 });

    expect(response.statusCode).toBe(200);

    const { updatedAt, ...updated } = response.body.data;

    expect(updated).toEqual({
      ...transaction,
      amount: 500
    });
  });

  test("Should reject an empty update", async () => {

    const transaction = await createTransaction();

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({});

    expect(response.statusCode).toBe(400);

    const stored = await request(app)
      .get(`/transactions/${transaction.id}`);

    expect(stored.statusCode).toBe(200);
    expect(stored.body.data).toEqual(transaction);
  });

  test("Should reject an update containing only unknown fields", async () => {

    const transaction = await createTransaction();

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({
        unknownField: "invalid"
      });

    expect(response.statusCode).toBe(400);

    const stored = await request(app)
      .get(`/transactions/${transaction.id}`);

    expect(stored.statusCode).toBe(200);
    expect(stored.body.data).toEqual(transaction);
  });

  test("Should prevent overwriting the transaction ID", async () => {

    const transaction = await createTransaction();

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({
        id: randomUUID(),
        amount: 500
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.id).toBe(transaction.id);
    expect(response.body.data.amount).toBe(500);
  });

  test("Should prevent overwriting the creation timestamp", async () => {

    const transaction = await createTransaction();

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({
        createdAt: "2000-01-01T00:00:00.000Z",
        amount: 500
      });

    expect(response.statusCode).toBe(200);

    expect(response.body.data.createdAt)
      .toBe(transaction.createdAt);
  });

  test("Should not partially apply an invalid update", async () => {

    const transaction = await createTransaction();

    const response = await request(app)
      .patch(`/transactions/${transaction.id}`)
      .send({
        category: "Travel",
        description: "Updated description",
        amount: -500
      });

    expect(response.statusCode).toBe(400);

    const stored = await request(app)
      .get(`/transactions/${transaction.id}`);

    expect(stored.statusCode).toBe(200);
    expect(stored.body.data).toEqual(transaction);
  });

});

describe("Transaction Deletion Integrity", () => {

  test("Should preserve other transactions when deleting one", async () => {

    const first = await createTransaction({
      category: "Food"
    });

    const second = await createTransaction({
      category: "Travel"
    });

    const third = await createTransaction({
      category: "Shopping"
    });

    const deleted = await request(app)
      .delete(`/transactions/${second.id}`);

    expect(deleted.statusCode).toBe(200);

    const response = await request(app)
      .get("/transactions");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(2);

    expect(response.body.data).toEqual(
      expect.arrayContaining([first, third])
    );

    expect(response.body.data).not.toEqual(
      expect.arrayContaining([second])
    );
  });

  test("Should return an empty collection after deleting the last transaction", async () => {

    const transaction = await createTransaction();

    const deleted = await request(app)
      .delete(`/transactions/${transaction.id}`);

    expect(deleted.statusCode).toBe(200);

    const response = await request(app)
      .get("/transactions");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(0);
    expect(response.body.data).toEqual([]);
  });

});

describe("Protected Field Update Validation", () => {

  test.each([
    ["id", randomUUID()],
    ["createdAt", "2000-01-01T00:00:00.000Z"],
    ["updatedAt", "2000-01-01T00:00:00.000Z"]
  ])(
    "Should reject an update containing only protected field %s",
    async (field, value) => {

      const transaction = await createTransaction();

      const response = await request(app)
        .patch(`/transactions/${transaction.id}`)
        .send({
          [field]: value
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      const stored = await request(app)
        .get(`/transactions/${transaction.id}`);

      expect(stored.statusCode).toBe(200);
      expect(stored.body.data).toEqual(transaction);
    }
  );

});