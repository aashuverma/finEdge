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

const validAmounts = [
      ["positive integer", 100],
      ["small positive decimal", 0.01],
      ["decimal amount", 125.75],
      ["numeric string", "100"]
    ];

const invalidAmounts = [
      ["zero", 0],
      ["negative integer", -100],
      ["negative decimal", -0.01],
      ["null", null],
      ["empty string", ""],
      ["non-numeric string", "abc"],
      ["boolean true", true],
      ["boolean false", false],
      ["empty array", []],
      ["array containing a number", [100]],
      ["object", {}],
      ["infinity string", "Infinity"]
    ];

describe("Transaction Input Validation", () => {

  describe("Amount Validation", () => {

    test.each(validAmounts)(
      "Should accept %s",
      async (label, amount) => {

        const response = await request(app)
          .post("/transactions")
          .send({
            ...validTransaction,
            amount
          });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        expect(response.body.data.amount)
          .toBe(Number(amount));

        expect(typeof response.body.data.amount)
          .toBe("number");
      }
    );

    

    test.each(invalidAmounts)(
      "Should reject %s",
      async (label, amount) => {

        const response = await request(app)
          .post("/transactions")
          .send({
            ...validTransaction,
            amount
          });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.error)
          .toHaveProperty("message");

        // Ensure invalid data was not saved.
        const transactions = await request(app)
          .get("/transactions");

        expect(transactions.statusCode).toBe(200);
        expect(transactions.body.count).toBe(0);
        expect(transactions.body.data).toEqual([]);
      }
    );

    test("Should reject a missing amount", async () => {

      const payload = { ...validTransaction };
      delete payload.amount;

      const response = await request(app)
        .post("/transactions")
        .send(payload);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      const transactions = await request(app)
        .get("/transactions");

      expect(transactions.statusCode).toBe(200);
      expect(transactions.body.data).toEqual([]);
    });

  });

  describe("Amount Validation During Updates", () => {

  test.each(invalidAmounts)(
    "Should reject updating amount to %s",
    async (label, amount) => {

      const created = await request(app)
        .post("/transactions")
        .send(validTransaction);

      expect(created.statusCode).toBe(201);

      const id = created.body.data.id;

      const response = await request(app)
        .patch(`/transactions/${id}`)
        .send({ amount });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      // Verify that the original transaction
      // remains unchanged.
      const stored = await request(app)
        .get(`/transactions/${id}`);

      expect(stored.statusCode).toBe(200);
      expect(stored.body.data).toEqual(created.body.data);
    }
  );

  test.each(validAmounts)(
    "Should accept updating amount to %s",
    async (label, amount) => {

      const created = await request(app)
        .post("/transactions")
        .send(validTransaction);

      expect(created.statusCode).toBe(201);

      const id = created.body.data.id;

      const response = await request(app)
        .patch(`/transactions/${id}`)
        .send({ amount });

      expect(response.statusCode).toBe(200);
      expect(response.body.data.amount)
        .toBe(Number(amount));
    }
  );

});
});

describe("Transaction Fields Validation", () => {

  const invalidFields = [
    // Transaction type
    ["type", null],
    ["type", ""],
    ["type", "   "],
    ["type", "transfer"],
    ["type", "EXPENSE"],
    ["type", 123],
    ["type", true],
    ["type", ["expense"]],
    ["type", {}],

    // Category
    ["category", null],
    ["category", ""],
    ["category", "   "],
    ["category", 123],
    ["category", true],
    ["category", ["Food"]],
    ["category", {}],

    // Date
    ["date", null],
    ["date", ""],
    ["date", "   "],

    // Description
    ["description", 123],
    ["description", true],
    ["description", ["Lunch"]],
    ["description", {}]
  ];

  test.each(invalidFields)(
    "Should reject invalid %s: %j",
    async (field, value) => {

      const response = await request(app)
        .post("/transactions")
        .send({
          ...validTransaction,
          [field]: value
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      const stored = await request(app)
        .get("/transactions");

      expect(stored.statusCode).toBe(200);
      expect(stored.body.data).toEqual([]);
    }
  );

  test.each(["type", "category", "date"])(
    "Should reject missing %s",
    async (field) => {

      const payload = { ...validTransaction };
      delete payload[field];

      const response = await request(app)
        .post("/transactions")
        .send(payload);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      const stored = await request(app)
        .get("/transactions");

      expect(stored.statusCode).toBe(200);
      expect(stored.body.data).toEqual([]);
    }
  );

  test("Should accept a missing description", async () => {

    const payload = { ...validTransaction };
    delete payload.description;

    const response = await request(app)
      .post("/transactions")
      .send(payload);

    expect(response.statusCode).toBe(201);
    expect(response.body.data.description).toBe("");
  });

  test("Should accept an empty description", async () => {

    const response = await request(app)
      .post("/transactions")
      .send({
        ...validTransaction,
        description: ""
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.data.description).toBe("");
  });

  test.each(["income", "expense"])(
    "Should accept transaction type %s",
    async (type) => {

      const response = await request(app)
        .post("/transactions")
        .send({
          ...validTransaction,
          type
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.data.type).toBe(type);
    }
  );

});

describe("Transaction Category Update Validation", () => {

  const invalidCategories = [
    ["null", null],
    ["empty string", ""],
    ["whitespace", "   "],
    ["number", 123],
    ["boolean", true],
    ["array", ["Food"]],
    ["empty array", []],
    ["object", {}]
  ];

  test.each(invalidCategories)(
    "Should reject category update with %s",
    async (label, category) => {

      const created = await request(app)
        .post("/transactions")
        .send(validTransaction);

      expect(created.statusCode).toBe(201);

      const id = created.body.data.id;

      const response = await request(app)
        .patch(`/transactions/${id}`)
        .send({ category });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      const stored = await request(app)
        .get(`/transactions/${id}`);

      expect(stored.statusCode).toBe(200);
      expect(stored.body.data).toEqual(created.body.data);
    }
  );

  test("Should accept a valid category update", async () => {

    const created = await request(app)
      .post("/transactions")
      .send(validTransaction);

    expect(created.statusCode).toBe(201);

    const response = await request(app)
      .patch(`/transactions/${created.body.data.id}`)
      .send({ category: "Travel" });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.category).toBe("Travel");
  });

  test("Should trim whitespace from a valid category", async () => {

    const created = await request(app)
      .post("/transactions")
      .send(validTransaction);

    expect(created.statusCode).toBe(201);

    const response = await request(app)
      .patch(`/transactions/${created.body.data.id}`)
      .send({ category: "  Shopping  " });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.category).toBe("Shopping");
  });

});

