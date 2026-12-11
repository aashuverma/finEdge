const request = require("supertest");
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

const validDates = [
  ["normal date", "2026-12-10"],
  ["leap year", "2024-02-29"],
  ["valid century leap year", "2000-02-29"],
  ["February boundary", "2026-02-28"],
  ["31-day month boundary", "2026-01-31"],
  ["30-day month boundary", "2026-04-30"]
];

const invalidDates = [
  ["non-leap year", "2026-02-29"],
  ["February 30", "2026-02-30"],
  ["April 31", "2026-04-31"],
  ["invalid century leap year", "1900-02-29"],
  ["month 13", "2026-13-01"],
  ["month zero", "2026-00-10"],
  ["day zero", "2026-01-00"],
  ["day 32", "2026-01-32"],
  ["incorrect format", "10/12/2026"],
  ["incorrect separator", "2026/12/10"],
  ["natural language", "yesterday"],
  ["numeric date", 20261210],
  ["array", ["2026-12-10"]],
  ["object", {}],
  ["boolean", true]
];

describe("Transaction Date Validation", () => {

  describe("POST /transactions", () => {

    test.each(validDates)(
      "Should accept %s",
      async (label, date) => {

        const response = await request(app)
          .post("/transactions")
          .send({
            ...validTransaction,
            date
          });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.date).toBe(date);
      }
    );

    test.each(invalidDates)(
      "Should reject %s",
      async (label, date) => {

        const response = await request(app)
          .post("/transactions")
          .send({
            ...validTransaction,
            date
          });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);

        const stored = await request(app)
          .get("/transactions");

        expect(stored.statusCode).toBe(200);
        expect(stored.body.data).toEqual([]);
      }
    );

  });

  describe("PATCH /transactions/:id", () => {

    test.each(validDates)(
      "Should accept updating to %s",
      async (label, date) => {

        const created = await request(app)
          .post("/transactions")
          .send(validTransaction);

        expect(created.statusCode).toBe(201);

        const id = created.body.data.id;

        const response = await request(app)
          .patch(`/transactions/${id}`)
          .send({ date });

        expect(response.statusCode).toBe(200);
        expect(response.body.data.date).toBe(date);

        const stored = await request(app)
          .get(`/transactions/${id}`);

        expect(stored.statusCode).toBe(200);
        expect(stored.body.data.date).toBe(date);
      }
    );

    test.each(invalidDates)(
      "Should reject updating to %s",
      async (label, date) => {

        const created = await request(app)
          .post("/transactions")
          .send(validTransaction);

        expect(created.statusCode).toBe(201);

        const id = created.body.data.id;

        const response = await request(app)
          .patch(`/transactions/${id}`)
          .send({ date });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);

        const stored = await request(app)
          .get(`/transactions/${id}`);

        expect(stored.statusCode).toBe(200);
        expect(stored.body.data).toEqual(created.body.data);
      }
    );

  });

});