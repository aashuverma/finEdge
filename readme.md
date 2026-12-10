# FinEdge – Personal Finance Management API

FinEdge is a RESTful backend application built with Node.js and Express.js to manage personal finances. It allows users to register, record income and expenses, track budgets, view financial summaries, and analyze transaction trends.

## Features

- **User Management:** Register users with password hashing using bcrypt.
- **Transaction Management:** Create, view, update, and delete income and expense transactions.
- **Financial Summary:** Calculate total income, total expenses, and balance.
- **Budget Management:** Create and view monthly budgets with savings targets.
- **Analytics:** View category-wise totals and monthly income/expense trends.
- **Input Validation:** Validate request data using express-validator.
- **Custom Error Handling:** Centralized error handling with appropriate HTTP status codes.
- **Logging Middleware:** Log HTTP requests, response status codes, and execution time.
- **TTL Caching:** Cache financial summaries to improve response efficiency.
- **JSON File Persistence:** Store application data using Node.js fs/promises.
- **Automated Testing:** Test API endpoints using Jest and Supertest.

## Tech Stack

- Node.js
- Express.js
- JavaScript
- bcryptjs
- jsonwebtoken (dependency installed; authentication not implemented)
- express-validator
- fs/promises
- Jest
- Supertest
- dotenv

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
│   ├── errorHandler.js
│   ├── logger.js
│   └── validateRequest.js
│
├── models/
│   ├── userModel.js
│   ├── transactionModel.js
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
│   └── app.test.js
│
├── utils/
│   ├── cache.js
│   ├── errorHelper.js
│   └── fileHelper.js
│
├── validators/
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
git clone <YOUR_GITHUB_REPOSITORY_URL>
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

| Method | Endpoint  | Description      |
| ------ | --------- | ---------------- |
| GET    | `/health` | Check API status |

### Users

| Method | Endpoint | Description         |
| ------ | -------- | ------------------- |
| POST   | `/users` | Register a new user |

Example request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123"
}
```

### Transactions

| Method | Endpoint            | Description           |
| ------ | ------------------- | --------------------- |
| POST   | `/transactions`     | Create a transaction  |
| GET    | `/transactions`     | Get all transactions  |
| GET    | `/transactions/:id` | Get transaction by ID |
| PATCH  | `/transactions/:id` | Update a transaction  |
| DELETE | `/transactions/:id` | Delete a transaction  |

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

Transaction type can be `income` or `expense`.

### Financial Summary

| Method | Endpoint   | Description                       |
| ------ | ---------- | --------------------------------- |
| GET    | `/summary` | Get income, expenses, and balance |

### Analytics

| Method | Endpoint     | Description               |
| ------ | ------------ | ------------------------- |
| GET    | `/analytics` | Get transaction analytics |

Supported query parameters:

- `type`: Filter by `income` or `expense`.
- `startDate`: Filter transactions from a date.
- `endDate`: Filter transactions until a date.

Example:

```text
GET /analytics?type=expense&startDate=2026-12-01&endDate=2026-12-31
```

### Budgets

| Method | Endpoint       | Description             |
| ------ | -------------- | ----------------------- |
| POST   | `/budgets`     | Create a monthly budget |
| GET    | `/budgets`     | Get all budgets         |
| GET    | `/budgets/:id` | Get budget by ID        |

Example request:

```json
{
  "month": "2026-12",
  "monthlyGoal": 30000,
  "savingsTarget": 10000
}
```

## Error Handling

The application uses centralized error handling and custom error classes.

Common HTTP status codes:

| Status | Description           |
| ------ | --------------------- |
| 200    | Successful request    |
| 201    | Resource created      |
| 400    | Validation error      |
| 404    | Resource not found    |
| 409    | Conflict              |
| 500    | Internal server error |

## Caching

FinEdge uses an in-memory TTL cache for the financial summary endpoint.

- Summary results are cached for the configured duration.
- Cache expires automatically after the TTL.
- Cache is invalidated when a transaction is created, updated, or deleted.

Configure the cache duration using `CACHE_TTL_MS` in `.env`.

## Data Storage

The application uses Node.js `fs/promises` to read and write JSON files.

Data is stored in the `data/` directory:

- `users.json`
- `transactions.json`
- `budgets.json`

The data directory is created automatically when files are written.

## Running Tests

Run the automated test suite:

```bash
npm test
```

The project uses Jest and Supertest for API testing.

Current test result: **18 tests passed.**

## Future Improvements

- JWT-based authentication and authorization.
- User-specific transaction and budget access.
- Database integration using MongoDB.
- Additional reporting and financial insights.

## Author

Developed as a backend project using Node.js and Express.js.
