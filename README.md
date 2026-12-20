# Personal Book Manager

A full-stack Personal Book Manager built with the MERN stack and Next.js App Router — featuring JWT authentication (`httpOnly` cookies), personal book management, a curated **Book Catalogue** (sourced from Open Library across 10 categories), reading progress tracking, filtering, and dashboard statistics.

## Features

- **Authentication:** Sign up, log in, log out, and session persistence using signed JWTs in `httpOnly` cookies (`bcryptjs` password hashing, rate limiting on auth routes).
- **Personal Book Management:** Add, view, edit, and delete personal books (`title`, `author`, normalized `tags`, and status: `Want to Read` | `Reading` | `Completed`).
- **Book Catalogue:** Browse curated books across 10 categories with cover images, search by title/author, category filtering, personal reading-status filtering, sorting, pagination, book detail view, and independent per-user reading list controls.
- **Dashboard:** Shows real per-user reading statistics (`Total`, `Want to Read`, `Reading`, `Completed`) computed from MongoDB aggregations.
- **Security & Reliability:** Owner-scoped queries, `ObjectId` validation, Zod request validation, unique compound index on `(userId, catalogueBookId)`, Helmet headers, restricted CORS with credentials, centralized error handling, and zero leaked secrets.

## Tech Stack

- **Backend:** Node.js, Express.js, JavaScript (ESM), MongoDB Atlas / MongoDB, Mongoose, JWT, bcryptjs, Zod, Helmet, CORS, express-rate-limit.
- **Frontend:** Next.js 15 (App Router), React 19, JavaScript, Tailwind CSS v4, Fetch API, React Context, Lucide React.
- **Testing & Tools:** Node.js Test Runner, Supertest, Postman.

## Project Structure

```text
personal_book/
├── backend/
│   ├── postman/                 # Postman collection
│   ├── src/
│   │   ├── config/              # Environment validation & MongoDB connection
│   │   ├── controllers/         # HTTP handlers
│   │   ├── middleware/          # Auth, Zod validation, rate limiting, errors
│   │   ├── models/              # User, Book, CatalogueBook, UserBook
│   │   ├── routes/              # /api/health, /auth, /books, /catalogue, /my-books, /dashboard
│   │   ├── scripts/             # Repeatable Open Library catalogue seeder
│   │   ├── services/            # Business logic & Mongoose queries
│   │   ├── utils/               # AppError, JWT, cookies, tag normalization
│   │   ├── validators/          # Zod schemas
│   │   ├── app.js               # Express app (importable for tests)
│   │   └── server.js            # Startup & graceful shutdown
│   └── tests/api.test.js        # Automated unit, middleware & DB integration tests
└── frontend/
    └── src/
        ├── app/                 # /, /login, /register, /dashboard, /catalogue
        ├── components/          # AppHeader, StatsCards, BookCard, CatalogueBookCard, Modals
        ├── context/             # AuthContext
        └── lib/                 # Fetch API client & constants
```

## API Endpoints

Base URL: `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & DB health (`200` connected, `503` disconnected) |
| `POST` | `/api/auth/register` | Public | Register a user & set `httpOnly` JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user & set `httpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user |
| `POST` | `/api/books` | Protected | Create a personal book |
| `GET` | `/api/books` | Protected | List personal books (`?status=` & `?tag=`) |
| `GET` | `/api/books/:id` | Protected | Get a single owned personal book |
| `PUT` | `/api/books/:id` | Protected | Update allowed fields on an owned book |
| `DELETE` | `/api/books/:id` | Protected | Delete an owned personal book |
| `GET` | `/api/catalogue` | Protected | Paginated catalogue (`?q=&category=&status=&sort=&page=&limit=`) |
| `GET` | `/api/catalogue/categories` | Protected | All 10 categories with book counts |
| `GET` | `/api/catalogue/:id` | Protected | Single catalogue book + user's reading record |
| `GET` | `/api/my-books` | Protected | Authenticated user's catalogue reading list |
| `POST` | `/api/my-books` | Protected | Add a catalogue book to personal reading list |
| `PATCH` | `/api/my-books/:id/status` | Protected | Update reading status for a catalogue record |
| `DELETE` | `/api/my-books/:id` | Protected | Remove a catalogue record from personal list |
| `GET` | `/api/dashboard` | Protected | Per-user reading statistics (`total`, `counts`, `byStatus`, `catalogueReadingList`, `personalBooks`) |

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env       # Set MONGODB_URI and a 32+ char JWT_SECRET
npm run seed:catalogue     # Seed genuine books from Open Library (repeatable/safe)
npm run dev                # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev                # http://localhost:3000
```

## Environment Variables (Placeholders Only)

**Backend (`backend/.env`):** `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `COOKIE_SAME_SITE` (see `backend/.env.example`).  
**Frontend (`frontend/.env.local`):** `NEXT_PUBLIC_API_URL` (see `frontend/.env.example`).

## Running Tests

```powershell
cd backend
# Unit & HTTP middleware tests
npm test

# Full suite including MongoDB integration tests (use an isolated test DB)
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017/personal_book_manager_test"
npm test
```

## Links & Deployment

- **GitHub Repository:** https://github.com/mubashirhussen/personal_book
- **Backend (Render):** https://personal-book.onrender.com (ensure `MONGODB_URI` starts with `mongodb+srv://`, `NODE_ENV=production`, `COOKIE_SAME_SITE=none`, and `FRONTEND_URL` matches your Vercel URL)
- **Frontend (Vercel):** Set Root Directory to `frontend` and `NEXT_PUBLIC_API_URL` to `https://personal-book.onrender.com/api`
