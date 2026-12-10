const fs = require("fs");
const os = require("os");
const path = require("path");

// Create temporary storage for tests
const tempFolder = fs.mkdtempSync(path.join(os.tmpdir(), "finedge-"));

process.env.DATA_DIR = tempFolder;

const request = require("supertest");
const app = require("../app");

afterAll(() => {
  fs.rmSync(tempFolder, { recursive: true, force: true });
});

describe("FinEdge API", () => {
  let transactionId;
  let budgetId;

  test("GET /health should return 200", async () => {
    const response = await request(app).get("/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe("ok");
  });

  describe("Users", () => {
    const user = {
      name: "Test User",
      email: "test@example.com",
      password: "Test@12345",
    };

    test("POST /users should register a user", async () => {
      const response = await request(app).post("/users").send(user);

      expect(response.statusCode).toBe(201);
      expect(response.body.data.email).toBe(user.email);
      expect(response.body.data.password).toBeUndefined();
    });

    test("POST /users should reject duplicate email", async () => {
      const response = await request(app).post("/users").send(user);

      expect(response.statusCode).toBe(409);
    });

    test("POST /users should reject invalid data", async () => {
      const response = await request(app).post("/users").send({
        name: "Test",
        email: "invalid-email",
        password: "123",
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe("Transactions", () => {
    test("POST /transactions should create a transaction", async () => {
      const response = await request(app).post("/transactions").send({
        type: "income",
        category: "Salary",
        amount: 1000,
        description: "Monthly salary",
        date: "2026-12-10",
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.data.id).toBeDefined();

      transactionId = response.body.data.id;
    });

    test("POST /transactions should reject invalid data", async () => {
      const response = await request(app).post("/transactions").send({
        type: "gift",
        category: "",
        amount: -5,
        date: "invalid",
      });

      expect(response.statusCode).toBe(400);
    });

    test("GET /transactions should return all transactions", async () => {
      const response = await request(app).get("/transactions");

      expect(response.statusCode).toBe(200);
      expect(response.body.count).toBe(1);
    });

    test("GET /transactions/:id should return one transaction", async () => {
      const response = await request(app).get(`/transactions/${transactionId}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.id).toBe(transactionId);
    });

    test("GET /transactions/:id should return 404 if not found", async () => {
      const response = await request(app).get("/transactions/does-not-exist");

      expect(response.statusCode).toBe(404);
    });

    test("PATCH /transactions/:id should update a transaction", async () => {
      const response = await request(app)
        .patch(`/transactions/${transactionId}`)
        .send({ amount: 1500 });

      expect(response.statusCode).toBe(200);
      expect(response.body.data.amount).toBe(1500);
    });

    test("DELETE /transactions/:id should delete a transaction", async () => {
      const response = await request(app).delete(
        `/transactions/${transactionId}`,
      );

      expect([200, 204]).toContain(response.statusCode);
    });
  });

  describe("Summary and Cache", () => {
    test("GET /summary should calculate totals", async () => {
      const response = await request(app).get("/summary");

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalIncome).toBe(0);
      expect(response.body.data.totalExpense).toBe(0);
      expect(response.body.data.balance).toBe(0);
    });

    test("GET /summary should return a valid summary again", async () => {
      const response = await request(app).get("/summary");

      expect(response.statusCode).toBe(200);
      expect(response.body.data).toHaveProperty("balance");
    });
  });

  describe("Budgets", () => {
    test("POST /budgets should create a budget", async () => {
      const response = await request(app).post("/budgets").send({
        month: "2026-12",
        monthlyGoal: 30000,
        savingsTarget: 10000,
      });

      expect(response.statusCode).toBe(201);
      expect(response.body.data.id).toBeDefined();

      budgetId = response.body.data.id;
    });

    test("GET /budgets should return all budgets", async () => {
      const response = await request(app).get("/budgets");

      expect(response.statusCode).toBe(200);
      expect(response.body.count).toBe(1);
    });

    test("GET /budgets/:id should return one budget", async () => {
      const response = await request(app).get(`/budgets/${budgetId}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.id).toBe(budgetId);
    });

    test("POST /budgets should reject invalid data", async () => {
      const response = await request(app).post("/budgets").send({
        month: "December",
        monthlyGoal: -100,
        savingsTarget: -500,
      });

      expect(response.statusCode).toBe(400);
    });
  });

  test("Unknown route should return 404", async () => {
    const response = await request(app).get("/unknown-route");

    expect(response.statusCode).toBe(404);
  });
});
