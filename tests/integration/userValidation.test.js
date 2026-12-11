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

// Verify that invalid registrations are not persisted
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

describe("User Registration Validation", () => {

  const invalidFields = [
    // Name validation
    ["name", null],
    ["name", ""],
    ["name", "   "],
    ["name", "A"],
    ["name", 123],
    ["name", true],
    ["name", ["Test User"]],
    ["name", {}],

    // Email validation
    ["email", null],
    ["email", ""],
    ["email", "   "],
    ["email", "invalid-email"],
    ["email", "test@"],
    ["email", "@example.com"],
    ["email", "test@example"],
    ["email", 123],
    ["email", true],
    ["email", ["test@example.com"]],
    ["email", {}],

    // Password validation
    ["password", null],
    ["password", ""],
    ["password", "1234567"],
    ["password", 12345678],
    ["password", true],
    ["password", ["Password123"]],
    ["password", {}]
  ];

  test.each(invalidFields)(
    "Should reject invalid %s: %j",
    async (field, value) => {

      const response = await request(app)
        .post("/users")
        .send({
          ...validUser,
          [field]: value
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toHaveProperty("message");

      const storedUsers = await getStoredUsers();

      expect(storedUsers).toEqual([]);
    }
  );

  test.each(["name", "email", "password"])(
    "Should reject missing %s",
    async (field) => {

      const payload = { ...validUser };
      delete payload[field];

      const response = await request(app)
        .post("/users")
        .send(payload);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);

      expect(await getStoredUsers()).toEqual([]);
    }
  );

  test.each([
    ["minimum name length", { name: "AB" }],
    ["minimum password length", { password: "Abcd1234" }],
    ["name containing spaces", { name: "Test Middle User" }],
    ["Unicode name", { name: "श्रावणी" }],
    ["name with surrounding whitespace", { name: "  Test User  " }]
  ])(
    "Should accept %s",
    async (label, overrides) => {

      const response = await request(app)
        .post("/users")
        .send({
          ...validUser,
          ...overrides
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);

      const storedUsers = await getStoredUsers();

      expect(storedUsers).toHaveLength(1);
    }
  );

});