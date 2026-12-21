# Personal Book Manager (BookShelf)

A full-stack Personal Book Manager built with the MERN stack and Next.js App Router — featuring JWT authentication (`httpOnly` cookies), personal book management, a curated **650-book Catalogue** (sourced from Open Library across 10 categories), reading goals & streaks, reviews/ratings/notes/highlights, personalized recommendations, reading challenges & achievements, a reading calendar & activity timeline, and an admin catalogue panel.

## Live Deployment

- **Frontend (Vercel):** https://personal-book-3s5g.vercel.app
- **Backend API (Render):** https://personal-book.onrender.com
- **Health Check:** https://personal-book.onrender.com/api/health
- **GitHub Repository:** https://github.com/mubashirhussen/personal_book

> **Reviewer Note:** The backend runs on Render's free tier, so the very first request after a period of inactivity may take ~30–50 seconds to wake up. Subsequent requests are fast.

## Design System

Minimal editorial palette using only three primary colors:
- **Warm White:** `#F7F7F4` (backgrounds & surfaces)
- **Charcoal:** `#242824` (headings, text, navigation, icons)
- **Muted Sage:** `#71866F` (primary buttons, active sidebar navigation, progress bars, focus indicators)

## Features

- **Authentication:** Sign up, log in, log out, session persistence via signed JWTs in `httpOnly` cookies (`bcryptjs` password hashing, rate limiting on auth routes).
- **Personal Books:** Add, edit, delete, filter by status (`Want to Read` | `Reading` | `Completed`) and tags, inline status updates.
- **Book Catalogue (650 real books):** Curated Open Library titles across 10 categories, cover images with fallbacks, server-side search, category/status filters, sorting, pagination, and tabbed details modal.
- **My Books:** Personal catalogue reading list grouped by `Want to Read`, `Currently Reading`, and `Completed`.
- **Reading Goals & Streaks:** Annual/monthly goals, progress bars, reading session logging, current/longest streaks, and monthly activity chart.
- **Reviews, Ratings, Notes & Highlights:** 1–5 star ratings with average calculations, private-by-default reviews (opt-in public), strictly private notes and highlights.
- **Discover / Recommendations:** Rule-based personalized recommendations with transparent reasons, similar books, popular books, trending books (30-day distinct users), and dismissal tracking.
- **Challenges & Achievements:** Join/leave challenges, automated server-side progress tracking, and milestone badges.
- **Reading Calendar & Timeline:** Monthly reading calendar, activity intensity heatmap, daily details panel, stats, and real chronological timeline.
- **Admin Catalogue Management:** Role-protected (`admin`) dashboard, add/edit books, JSON bulk import with quality counts, safe archive/restore preserving user reading records.

## Tech Stack

- **Backend:** Node.js, Express.js, JavaScript (ESM), MongoDB Atlas, Mongoose, JWT, bcryptjs, Zod, Helmet, CORS, express-rate-limit.
- **Frontend:** Next.js 15 (App Router), React 19, JavaScript, Tailwind CSS v4, Fetch API, React Context, Lucide React.
- **Testing & Deployment:** Node.js Test Runner, Supertest, Postman, MongoDB Atlas, Render, Vercel.

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env       # Set MONGODB_URI and a 32+ char JWT_SECRET
npm run seed:catalogue     # Import 650 genuine books from Open Library (repeatable)
npm run validate:catalogue # Run data quality report
npm run dev                # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env.local # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev                # http://localhost:3000
```

## Running Tests

```powershell
cd backend
npm test

# Full integration tests (use an isolated test database)
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017/personal_book_manager_test"
npm test
```

Latest verified suite: **29/29 passed, 0 failed, 0 skipped, 0 warnings**.
