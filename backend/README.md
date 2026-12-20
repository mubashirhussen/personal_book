# Personal Book Manager — Backend API

REST API built with Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (HttpOnly cookies), and bcryptjs.

## Local Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
3. Run in development mode:
   ```bash
   npm run dev
   ```
4. Run in production mode:
   ```bash
   npm start
   ```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | No | `development` (default), `production`, or `test` |
| `PORT` | No | Server port (default `5000`) |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string including DB name |
| `JWT_SECRET` | Yes | Strong random secret (at least 32 characters) |
| `JWT_EXPIRES_IN` | Yes | Token expiry duration (e.g., `7d`, `1d`) |
| `FRONTEND_URL` | Yes | Exact frontend origin allowed by CORS |
| `COOKIE_SAME_SITE` | No | `lax` (default), `strict`, or `none` (requires HTTPS) |

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server and database health check |
| `POST` | `/api/auth/register` | Public | Register a new user and set JWT cookie |
| `POST` | `/api/auth/login` | Public | Log in and set JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Protected | Return the current authenticated user |
| `POST` | `/api/books` | Protected | Create a new book for the current user |
| `GET` | `/api/books` | Protected | List current user's books (`?status=` & `?tag=`) |
| `GET` | `/api/books/:id` | Protected | Get a single book owned by the current user |
| `PUT` | `/api/books/:id` | Protected | Update allowed fields on an owned book |
| `DELETE` | `/api/books/:id` | Protected | Delete an owned book |
| `GET` | `/api/dashboard` | Protected | Total book count and per-status counts |

## Frontend Integration Notes

- Send requests with `credentials: 'include'` (fetch) or `withCredentials: true` (Axios) so the `httpOnly` cookie is sent and saved.
- For cross-site production deployments (e.g., Vercel frontend + Render backend), set `COOKIE_SAME_SITE=none` and `NODE_ENV=production` on the backend.
- Book statuses are `want-to-read`, `reading`, and `completed`.
- All error responses use `{ success: false, message, errors? }`.

## Running Tests

Run unit and HTTP/security middleware tests:
```bash
npm test
```

Run with full MongoDB integration tests against an isolated test database:
```bash
TEST_MONGODB_URI="mongodb+srv://.../personal_book_manager_test" npm test
```

## Postman Collection

Import `postman/personal-book-manager.postman_collection.json` into Postman. Postman stores the `httpOnly` cookie automatically after Register or Login.
