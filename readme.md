# FinEdge – Personal Finance Management API

FinEdge is a RESTful backend application built with Node.js and Express.js to manage personal finances. It allows users to register, authenticate using JWT-based sessions, record income and expenses, track budgets, view financial summaries, and analyze transaction trends.

## Features

- **User Management:** Register users with secure password hashing using bcrypt, email normalization, and duplicate account prevention.
- **JWT Authentication:** Authenticate users, generate JWT tokens, and verify mock user sessions.
- **Transaction Management:** Create, view, update, and delete income and expense transactions.
- **Financial Summary:** Calculate total income, total expenses, and balance with improved decimal precision.
- **Budget Management:** Create and view monthly budgets with validated savings targets.
- **Analytics:** View category-wise totals and monthly income/expense trends with date and transaction type filtering.
- **Input Validation:** Strict request validation using express-validator, including data types, calendar dates, numeric values, and required fields.
- **Custom Error Handling:** Centralized error handling with appropriate HTTP status codes.
- **Logging Middleware:** Log HTTP requests, response status codes, and execution time.
- **TTL Caching:** Cache financial summaries to improve response efficiency.
- **JSON File Persistence:** Store application data using Node.js fs/promises.
- **Automated Testing:** Comprehensive API, integration, edge-case, and regression testing using Jest and Supertest.
- **Postman Collection:** Ready-to-use API requests, including JWT authentication and session verification.

## Tech Stack

- Node.js
- Express.js
- JavaScript
- bcryptjs
- jsonwebtoken
- express-validator
- fs/promises
- Jest
- Supertest
- dotenv
- Postman

## Project Structure

```text
FinEdge/
│
├── config/
├── controllers/
│   ├── userController.js
│   ├── transactionController.js
│   └── budgetController.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   ├── logger.js
│   └── validateRequest.js
│
├── models/
│   ├── userModel.js
│   ├── transcationModel.js
│   └── budgetModel.js
│
├── routes/
│   ├── userRoutes.js
│   ├── transactionRoutes.js
│   └── budgetRoutes.js
│
├── services/
│   ├── userService.js
│   ├── transactionService.js
│   └── budgetService.js
│
├── tests/
│   ├── helpers/
│   │   └── testSetup.js
│   ├── integration/
│   │   ├── setup.test.js
│   │   ├── transactionEdgeCases.test.js
│   │   ├── transactionValidation.test.js
│   │   ├── transactionDateValidation.test.js
│   │   ├── transactionLifecycle.test.js
│   │   ├── userValidation.test.js
│   │   ├── userRegistration.test.js
│   │   └── userPasswordSecurity.test.js
│   └── app.test.js
│
├── utils/
│   ├── cache.js
│   ├── errorHelper.js
│   └── fileHelper.js
│
├── validator/
│   ├── userValidator.js
│   ├── transactionValidator.js
│   └── analyticsValidator.js
│
├── data/
├── app.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/aashuverma/finEdge.git
cd finEdge
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
DATA_DIR=./data
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
CACHE_TTL_MS=30000
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

Do not commit the `.env` file or expose the JWT secret.

### 4. Start the application

```bash
npm start
```

For development:

```bash
npm run dev
```

The API will run at:

`http://localhost:3000`

## API Endpoints

### Health Check

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/health` | Check API status |

### Users and Authentication

| Method | Endpoint | Description | Authentication |
| ------ | -------- | ----------- | -------------- |
| POST | `/users` | Register a new user | Not required |
| POST | `/users/login` | Authenticate a user and generate a JWT | Not required |
| GET | `/users/session` | Verify JWT and retrieve session details | Bearer Token |

#### Register User

Example request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```

Registration includes:

- Name, email, and password validation.
- Email normalization and duplicate email prevention.
- Password hashing using bcrypt.
- Minimum password length of 8 characters.
- Maximum password length of 72 UTF-8 bytes to prevent bcrypt password truncation.
- Exclusion of passwords and password hashes from API responses.

#### Login User

Endpoint:

```text
POST /users/login
```

Example request:

```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

Example successful response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2026-12-10T10:00:00.000Z"
    },
    "token": "generated-jwt-token"
  }
}
```

Invalid credentials return HTTP `401 Unauthorized`.

#### Verify User Session

Endpoint:

```text
GET /users/session
```

Include the JWT received during login in the Authorization header:

```http
Authorization: Bearer <token>
```

A valid token returns the authenticated user's session details, including the user ID, email, token issue time, and expiration time.

Missing, invalid, or expired tokens return HTTP `401 Unauthorized`.

### JWT-Based Mock Session (Bonus Feature)

FinEdge implements simple JWT-based user sessions as part of the assignment's bonus requirement.

The authentication flow is:

1. Register a user with a securely hashed password.
2. Authenticate the user using their email and password.
3. Generate a signed JWT using the configured secret.
4. Send the JWT in the Authorization header.
5. Verify the token using authentication middleware.
6. Return the authenticated user's session details.

JWT expiration is configurable using `JWT_EXPIRES_IN`.

This implementation provides mock user sessions. Transaction and budget endpoints remain publicly accessible, and user-specific resource authorization is outside the current scope.

### Transactions

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/transactions` | Create a transaction |
| GET | `/transactions` | Get all transactions |
| GET | `/transactions/:id` | Get transaction by ID |
| PATCH | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |

Example request:

```json
{
  "type": "expense",
  "category": "Food",
  "amount": 500,
  "description": "Grocery shopping",
  "date": "2026-12-10"
}
```

Transaction validation rules:

- Transaction type must be `income` or `expense`.
- Category must be a non-empty string.
- Amount must be a valid, finite, positive number or numeric string.
- Date must be a valid calendar date in `YYYY-MM-DD` format.
- Description is optional and must be a string when provided.
- Transaction updates must contain at least one supported field.
- Transaction IDs and creation timestamps cannot be modified through update requests.

Transactions include creation timestamps and update timestamps when modified.

### Financial Summary

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/summary` | Get income, expenses, and balance |

Example response:

```json
{
  "success": true,
  "data": {
    "totalIncome": 55000,
    "totalExpense": 500,
    "balance": 54500
  }
}
```

Financial summary values are rounded to two decimal places to reduce floating-point precision issues.

### Analytics

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/analytics` | Get transaction analytics |

Supported query parameters:

- `type`: Filter by `income` or `expense`.
- `startDate`: Filter transactions from a specified date.
- `endDate`: Filter transactions until a specified date.

Example:

```text
GET /analytics?type=expense&startDate=2026-12-01&endDate=2026-12-31
```

Analytics provides:

- Total number of matching transactions.
- Category-wise income and expense totals.
- Monthly income and expense trends.

Date filters are inclusive and must follow the `YYYY-MM-DD` format. The end date cannot be earlier than the start date.

### Budgets

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/budgets` | Create a monthly budget |
| GET | `/budgets` | Get all budgets |
| GET | `/budgets/:id` | Get budget by ID |

Example request:

```json
{
  "month": "2026-12",
  "monthlyGoal": 30000,
  "savingsTarget": 10000
}
```

Budget validation rules:

- Month must follow the `YYYY-MM` format with a valid month between 01 and 12.
- Monthly goal must be a finite number greater than zero.
- Savings target must be a finite, non-negative number.
- Invalid data types and empty numeric values are rejected.

## Error Handling

The application uses centralized error handling and custom error classes.

Common HTTP status codes:

| Status | Description |
| ------ | ----------- |
| 200 | Successful request |
| 201 | Resource created |
| 400 | Validation error |
| 401 | Unauthorized or invalid authentication |
| 404 | Resource not found |
| 409 | Conflict or duplicate resource |
| 500 | Internal server error |

Example error response:

```json
{
  "success": false,
  "error": {
    "message": "Invalid email or password"
  }
}
```

Validation errors may also include field-specific error details.

## Caching

FinEdge uses an in-memory TTL cache for the financial summary endpoint.

- Summary results are cached for the configured duration.
- Expired cache entries are discarded when accessed.
- Cache is invalidated when a transaction is created, updated, or deleted.

Configure the cache duration using `CACHE_TTL_MS` in `.env`.

## Data Storage

The application uses Node.js `fs/promises` to read and write JSON files.

Data is stored in the `data/` directory:

- `users.json`
- `transactions.json`
- `budgets.json`

The data directory is created automatically when files are written.

The storage directory can be configured using the `DATA_DIR` environment variable.

Passwords are stored as bcrypt hashes rather than plaintext.

## Running Tests

The project uses Jest and Supertest for automated API testing.

Run the complete automated test suite:

```bash
npm test
```

Run tests with reduced console output:

```bash
npm test -- --silent
```

Generate a test