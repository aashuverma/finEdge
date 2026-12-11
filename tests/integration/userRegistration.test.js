const request = require("supertest");
const fs = require("fs/promises");
const path = require("path");
const app = require("../../app");

const {
  setupTestEnvironment
} = require("../helpers/testSetup");

setupTestEnvironment();

const validUser = {
  name: "Test User",
  email: "test@example.com",
  password: "Password123"
};

async function getStoredUsers() {
  try {
    const content = await fs.readFile(
      path.join(process.env.DATA_DIR, "users.json"),
      "utf8"
    );

    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function registerUser(overrides = {}) {
  return request(app)
    .post("/users")
    .send({
      ...validUser,
      ...overrides
    });
}

describe("Email Normalization", () => {

  test.each([
    ["uppercase email", "TEST@EXAMPLE.COM"],
    ["mixed case email", "Test@Example.Com"],
    ["surrounding whitespace", "  test@example.com  "],
    ["uppercase and whitespace", "  TEST@EXAMPLE.COM  "]
  ])(
    "Should normalize %s",
    async (label, email) => {

      const response = await registerUser({ email });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe("test@example.com");

      const storedUsers = await getStoredUsers();

      expect(storedUsers).toHaveLength(1);
      expect(storedUsers[0].email).toBe("test@example.com");
    }
  );

});

describe("Duplicate Account Prevention", () => {

  test.each([
    ["identical email", "test@example.com"],
    ["uppercase local part", "TEST@example.com"],
    ["uppercase domain", "test@EXAMPLE.COM"],
    ["fully uppercase email", "TEST@EXAMPLE.COM"],
    ["surrounding whitespace", "  test@example.com  "],
    ["uppercase and whitespace", "  TEST@EXAMPLE.COM  "]
  ])(
    "Should reject duplicate registration with %s",
    async (label, email) => {

      const first = await registerUser();

      expect(first.statusCode).toBe(201);

      const second = await registerUser({
        email,
        name: "Another User",
        password: "AnotherPassword123"
      });

      expect(second.statusCode).toBe(409);
      expect(second.body.success).toBe(false);
      expect(second.body.error).toHaveProperty("message");

      const storedUsers = await getStoredUsers();

      expect(storedUsers).toHaveLength(1);
      expect(storedUsers[0].id).toBe(first.body.data.id);
      expect(storedUsers[0].email).toBe("test@example.com");
    }
  );

  test("Should reject lowercase duplicate after uppercase registration", async () => {

    const first = await registerUser({
      email: "TEST@EXAMPLE.COM"
    });

    expect(first.statusCode).toBe(201);

    const second = await registerUser({
      email: "test@example.com"
    });

    expect(second.statusCode).toBe(409);
    expect(await getStoredUsers()).toHaveLength(1);
  });

  test("Should not modify an existing account during duplicate registration", async () => {

    const first = await registerUser();

    expect(first.statusCode).toBe(201);

    const before = await getStoredUsers();

    const second = await registerUser({
      name: "Modified Name",
      password: "DifferentPassword123"
    });

    expect(second.statusCode).toBe(409);

    const after = await getStoredUsers();

    expect(after).toEqual(before);
  });

});

describe("Independent User Accounts", () => {

  test("Should allow different emails with the same name", async () => {

    const first = await registerUser();

    const second = await registerUser({
      email: "other@example.com"
    });

    expect(first.statusCode).toBe(201);
    expect(second.statusCode).toBe(201);

    const storedUsers = await getStoredUsers();

    expect(storedUsers).toHaveLength(2);
    expect(first.body.data.id).not.toBe(second.body.data.id);
  });

  test("Should allow different users with the same password", async () => {

    const first = await registerUser();

    const second = await registerUser({
      name: "Another User",
      email: "another@example.com"
    });

    expect(first.statusCode).toBe(201);
    expect(second.statusCode).toBe(201);

    expect(await getStoredUsers()).toHaveLength(2);
  });

});