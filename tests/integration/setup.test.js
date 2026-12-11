const request = require("supertest");
const app = require("../../app");

const {
  setupTestEnvironment
} = require("../helpers/testSetup");

setupTestEnvironment();

describe("Test environment isolation", () => {
  test("Should create a transaction in temporary storage", async () => {
    const response = await request(app)
      .post("/transactions")
      .send({
        type: "income",
        category: "Salary",
        amount: 1000,
        date: "2026-12-10"
      });

    expect(response.statusCode).toBe(201);

    const transactions = await request(app)
      .get("/transactions");

    expect(transactions.body.count).toBe(1);
  });

  test("Should start with no transactions", async () => {
    const response = await request(app)
      .get("/transactions");

    expect(response.statusCode).toBe(200);
    expect(response.body.count).toBe(0);
    expect(response.body.data).toEqual([]);
  });
});