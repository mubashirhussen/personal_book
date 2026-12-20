# Personal Book Manager

A clean, full-stack Personal Book Manager built with the MERN stack and Next.js App Router.

## Tech Stack

- **Backend:** Node.js, Express.js, JavaScript (ESM), MongoDB Atlas, Mongoose, JWT (HttpOnly cookies), bcryptjs, Zod, Helmet, CORS, rate limiting.
- **Frontend:** Next.js (App Router), React, JavaScript, Tailwind CSS, Fetch API, React Context, Lucide React.
- **Testing:** Node.js Test Runner, Supertest, Postman.

## Project Structure

```
personal_book/
├── backend/    # Express REST API + Mongoose models + Zod validation + tests
└── frontend/   # Next.js App Router UI + Tailwind CSS + Auth Context
```

## Quick Start (Local Development)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Add MONGODB_URI and a 32+ char JWT_SECRET
npm run dev            # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

## Running Backend Tests

```bash
cd backend
npm test
```

To also run MongoDB integration tests against an isolated test database:
```powershell
cd backend
$env:TEST_MONGODB_URI="<your-test-db-uri>"; npm test
```

## Deployment Notes

- **Database:** MongoDB Atlas cluster with restricted DB user credentials.
- **Backend (Render):** Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, and `COOKIE_SAME_SITE=none`.
- **Frontend (Vercel):** Set `NEXT_PUBLIC_API_URL` to your deployed Render backend URL ending with `/api`.
