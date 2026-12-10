# StockPulse API

> RESTful backend API for inventory and stock movement management, featuring transactional integrity, strict input validation, and Role-Based Access Control (RBAC).

---

## 🛠️ Tech Stack & Tools
* **Runtime:** Node.js (Native ES Modules `"type": "module"`)
* **Web Framework:** Express 5
* **Database:** MySQL 8 with connection pool (`mysql2/promise`)
* **Validation:** Zod v4
* **Authentication & Security:** JWT (`jsonwebtoken`), `bcrypt`, `cookie-parser`, RBAC
* **Network Security:** CORS allowlist
* **Testing:** Jest (HTTP integration tests)
* **Code Style:** StandardJS

---
## 🏗️ Architecture & Engineering Decisions

* **Layered Architecture & Dependency Injection:** Decoupled routing, HTTP controllers, and MySQL data models (`Routes -> Controllers -> Models`). Injecting models into `createApp()` keeps the Express instance pure and makes end-to-end HTTP testing straightforward without port collisions.

* **ACID Transactions & Row-Level Locking:** Stock movements (`IN` / `OUT`) run inside explicit MySQL transactions (`BEGIN TRANSACTION`, `COMMIT`, `ROLLBACK`) using `SELECT ... FOR UPDATE`. This locks the target product row during concurrent requests and prevents race conditions or negative inventory.

* **Integer Precision for Money & Stock:** Product prices (`price_cents`) and stock counters (`current_stock`, `min_stock`) are stored as `INT UNSIGNED` instead of floating-point types to avoid IEEE 754 rounding errors and enforce non-negative constraints at the storage engine level.

* **Stateless Authentication & Granular RBAC:** Sessions rely on JWTs stored in `HttpOnly`, `SameSite=Strict` cookies to mitigate XSS and CSRF risks, paired with role-based middleware (`picker`, `manager`, `admin`) and `ON DELETE RESTRICT` foreign keys to preserve audit history.

---
## 📁 Project Structure

```
stockpulse-api/
├── database/
│   └── schema.sql # Relational DDL, constraints, indexes, and foreign keys
├── src/
│   ├── config/ # Fail-fast env config and MySQL connection pool
│   ├── controllers/ # HTTP request/response orchestration (auth, products, movements)
│   ├── middlewares/ # JWT auth, RBAC role guard, CORS allowlist, and global error handler
│   ├── models/ # MySQL data access, ACID transactions, and JOIN queries
│   ├── routes/ # Express routers and middleware binding
│   ├── schemas/ # Zod v4 input validation schemas
│   ├── utils/ # Custom operational AppError hierarchy
│   ├── app.js # Pure Express app factory with Dependency Injection
│   └── server.js # Production HTTP server entrypoint
├── tests/
│   └── api.test.js # End-to-end HTTP integration tests (Jest + native fetch)
├── .env.example
├── .gitignore
└── package.json
```
---
## 🗄️ Database Schema

The relational model (`stockpulse_db`) runs on MySQL 8 (InnoDB) and enforces data integrity at the storage engine level across three tables

* **`users`:** Stores system operators with binary UUID v4 primary keys (`BINARY(16)`), unique `username`, `bcrypt`, `password_hash`, and an `ENUM('picker', 'manager', 'admin')` defaulting to the lowest privilege (`picker`).
* **`products`:** Master catalog storing unique `sku`, `name`, `current_stock`, `min_stock`, and `price_cents`. All numeric inventory and monetary columns use `INT UNSIGNED` to prevent negative values and floating-point inaccuracies.
* **`stock_movements`:** Immutable Kardex ledger recording every `IN` and `OUT` operation with `quantity`, `reason`, and timestamps. Linked to `products` and `users` via `ON DELETE RESTRICT` foreign keys and indexed by `(product_id, created_at)` for fast chronological lookups.

---
## 🔌 API Endpoints

| Method | Endpoint | Access / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Server health check endpoint |
|`POST`| `/auth/register`| Public | Register a new user (defaults to `picker` role)  |
|`POST`| `/auth/login` | Public | Authenticate credentials and issue `HttpOnly` JWT cookie |
|`POST`| `/auth/logout` | Public | Clear active session cookie |
|`GET`| `/auth/me` | Authenticated | Return current authenticated user profile |
|`GET`| `/products` | Authenticated | List product with `search`, `lowStock`, `page`, and `limit` filters |
|`GET`| `/products/:id` | Authenticated | Retrieve a single product by UUID   |
|`POST`| `/products` | `manager`, `admin` | Create a new catalog product (initial stock `0`) |
|`PATCH`| `/products/:id` | `manager`, `admin` | Partially update product metadata or price |
|`DELETE`| `/products/:id` | `admin` | Delete a product (fails with `409` if movements exist) |
|`GET`| `/movements` | Authenticated | List paginated stock movements (`JOIN` with product and user) |
|`POST`| `/movements` | Authenticated | Atomically record an `IN`/`OUT` movement and update stock |

---
## 🚀 Local Setup & Installation

1. **Clone the repository and install dependencies:**
```bash 
git clone <https://github.com/franangulo-dev/stockpulse-api.git>
cd stockpulse-api
npm install
```
2. **Initialize the MySQL database:**
Execute `database/schema.sql` in MySQL Workbench or via CLI to create `stockpulse_db` and its tables.

3. **Configure environment variables:**
Copy `.env.example` to `.env` and fill in your local credentials (ensure `SECRET_JWT_KEY` is at least 32 characters long):
```bash
cp .env.example .env
```

4. **Start the server:**
```bash
npm run dev # Development mode with native --watch
npm start  # Production mode
```

---

## 🧪 Testing & Code Style

* **Run end to end HTTP integration tests (Jest + native `fetch` against MySQL on ephemeral ports):**
```bash
npm test
```

* **Run StandardJS linter across the codebase:**
```bash
npm run lint
```