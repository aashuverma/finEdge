const request = require("supertest");
const bcrypt = require("bcryptjs");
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

describe("Password Storage Security", () => {

  test("Should never store a plaintext password", async () => {
    const response = await registerUser();

    expect(response.statusCode).toBe(201);

    const users = await getStoredUsers();

    expect(users).toHaveLength(1);
    expect(typeof users[0].password).toBe("string");
    expect(users[0].password).not.toBe(validUser.password);
  });

  test("Should generate a valid bcrypt password hash", async () => {
    const response = await registerUser();

    expect(response.statusCode).toBe(201);

    const users = await getStoredUsers();

    const matches = await bcrypt.compare(
      validUser.password,
      users[0].password
    );

    expect(matches).toBe(true);
  });

  test("Should not verify an incorrect password", async () => {
    const response = await registerUser();

    expect(response.statusCode).toBe(201);

    const users = await getStoredUsers();

    const matches = await bcrypt.compare(
      "IncorrectPassword123",
      users[0].password
    );

    expect(matches).toBe(false);
  });

  test("Should generate different hashes for identical passwords", async () => {
    const first = await registerUser();

    const second = await registerUser({
      email: "another@example.com"
    });

    expect(first.statusCode).toBe(201);
    expect(second.statusCode).toBe(201);

    const users = await getStoredUsers();

    expect(users).toHaveLength(2);

    expect(users[0].password).not.toBe(users[1].password);

    expect(
      await bcrypt.compare(validUser.password, users[0].password)
    ).toBe(true);

    expect(
      await bcrypt.compare(validUser.password, users[1].password)
    ).toBe(true);
  });

});

describe("Sensitive Information Exposure", () => {

  test("Should not expose passwords or hashes in registration response", async () => {
    const response = await registerUser();

    expect(response.statusCode).toBe(201);
    expect(response.body.data).not.toHaveProperty("password");

    const users = await getStoredUsers();
    const responseContent = JSON.stringify(response.body);

    expect(responseContent).not.toContain(validUser.password);
    expect(responseContent).not.toContain(users[0].password);
  });

  test("Should not expose credentials in duplicate registration response", async () => {
    const first = await registerUser();

    expect(first.statusCode).toBe(201);

    const second = await registerUser();

    expect(second.statusCode).toBe(409);

    const users = await getStoredUsers();
    const responseContent = JSON.stringify(second.body);

    expect(responseContent).not.toContain(validUser.password);
    expect(responseContent).not.toContain(users[0].password);
  });

  test("Should not expose passwords in validation errors", async () => {
    const password = "abc123";

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(400);

    expect(
      JSON.stringify(response.body)
    ).not.toContain(password);

    expect(await getStoredUsers()).toEqual([]);
  });

});

describe("Password Character Handling", () => {

  test("Should preserve intentional password whitespace", async () => {
    const password = "  Password123  ";

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(201);

    const users = await getStoredUsers();

    expect(
      await bcrypt.compare(password, users[0].password)
    ).toBe(true);

    expect(
      await bcrypt.compare(password.trim(), users[0].password)
    ).toBe(false);
  });

  test("Should correctly hash Unicode passwords", async () => {
    const password = "Secure密码123🔐";

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(201);

    const users = await getStoredUsers();

    expect(
      await bcrypt.compare(password, users[0].password)
    ).toBe(true);
  });

});

describe("Bcrypt Password Length Boundaries", () => {

  test("Should accept a password of exactly 72 bytes", async () => {
    const password = "A".repeat(72);

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(201);

    const users = await getStoredUsers();

    expect(
      await bcrypt.compare(password, users[0].password)
    ).toBe(true);
  });

  test("Should reject a password exceeding 72 bytes", async () => {
    const password = "A".repeat(73);

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);

    expect(await getStoredUsers()).toEqual([]);
  });

  test("Should reject multibyte passwords exceeding 72 bytes", async () => {
    const password = "🔐".repeat(20);

    expect(Buffer.byteLength(password, "utf8")).toBe(80);

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);

    expect(await getStoredUsers()).toEqual([]);
  });

});

describe("Multibyte Password Boundaries", () => {

  test.each([
    ["71 bytes", "A".repeat(67) + "🔐", 71],
    ["72 bytes", "🔐".repeat(18), 72]
  ])(
    "Should accept a multibyte password of %s",
    async (label, password, bytes) => {

      expect(Buffer.byteLength(password, "utf8")).toBe(bytes);

      const response = await registerUser({ password });

      expect(response.statusCode).toBe(201);

      const users = await getStoredUsers();

      expect(users).toHaveLength(1);

      expect(
        await bcrypt.compare(password, users[0].password)
      ).toBe(true);
    }
  );

  test("Should reject a multibyte password of exactly 73 bytes", async () => {

    const password = "🔐".repeat(18) + "A";

    expect(Buffer.byteLength(password, "utf8")).toBe(73);

    const response = await registerUser({ password });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(await getStoredUsers()).toEqual([]);
  });

});