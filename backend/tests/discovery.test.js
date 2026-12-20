import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-that-is-at-least-32-characters-long';
process.env.JWT_EXPIRES_IN = '1h';
process.env.FRONTEND_URL = 'http://localhost:3000';

const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { Book } = await import('../src/models/Book.js');
const { CatalogueBook } = await import('../src/models/CatalogueBook.js');
const { UserBook } = await import('../src/models/UserBook.js');
const { BookRating } = await import('../src/models/BookRating.js');
const { DismissedRecommendation } = await import('../src/models/DismissedRecommendation.js');
const { Challenge } = await import('../src/models/Challenge.js');
const { UserChallenge } = await import('../src/models/UserChallenge.js');
const { Achievement } = await import('../src/models/Achievement.js');
const { UserAchievement } = await import('../src/models/UserAchievement.js');
const { ReadingSession } = await import('../src/models/ReadingSession.js');

const app = createApp();
const testMongoUri = process.env.TEST_MONGODB_URI;

describe(
  'Recommendations, Challenges & Calendar integration tests',
  { skip: !testMongoUri },
  () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);
    let bookPy1;
    let bookPy2;
    let bookFic;

    before(async () => {
      await mongoose.connect(testMongoUri);
      await Promise.all([
        User.deleteMany({}),
        Book.deleteMany({}),
        CatalogueBook.deleteMany({}),
        UserBook.deleteMany({}),
        BookRating.deleteMany({}),
        DismissedRecommendation.deleteMany({}),
        Challenge.deleteMany({}),
        UserChallenge.deleteMany({}),
        Achievement.deleteMany({}),
        UserAchievement.deleteMany({}),
        ReadingSession.deleteMany({}),
      ]);

      await agentA.post('/api/auth/register').send({
        name: 'Alice Discover',
        email: 'alice-disc@example.com',
        password: 'StrongPassword123!',
      });
      await agentB.post('/api/auth/register').send({
        name: 'Bob Discover',
        email: 'bob-disc@example.com',
        password: 'StrongPassword123!',
      });

      [bookPy1, bookPy2, bookFic] = await CatalogueBook.create([
        {
          title: 'Python Crash Course',
          author: 'Eric Matthes',
          category: 'Programming and Software Development',
          publishedYear: 2019,
          sourceKey: 'python crash course::eric matthes',
        },
        {
          title: 'Fluent Python',
          author: 'Luciano Ramalho',
          category: 'Programming and Software Development',
          publishedYear: 2022,
          sourceKey: 'fluent python::luciano ramalho',
        },
        {
          title: 'The Hobbit',
          author: 'J.R.R. Tolkien',
          category: 'Fiction and Literature',
          publishedYear: 1937,
          sourceKey: 'the hobbit::j r r tolkien',
        },
      ]);
    });

    after(async () => {
      await Promise.all([
        User.deleteMany({}),
        Book.deleteMany({}),
        CatalogueBook.deleteMany({}),
        UserBook.deleteMany({}),
        BookRating.deleteMany({}),
        DismissedRecommendation.deleteMany({}),
        Challenge.deleteMany({}),
        UserChallenge.deleteMany({}),
        Achievement.deleteMany({}),
        UserAchievement.deleteMany({}),
        ReadingSession.deleteMany({}),
      ]);
      await mongoose.connection.close();
    });

    it('recommends matching category books, supports similar/popular/trending, and respects dismissals', async () => {
      // User A completes Python Crash Course and rates it 5
      await agentA.post('/api/my-books').send({
        catalogueBookId: bookPy1._id.toString(),
        status: 'completed',
      });
      await agentA.post('/api/ratings').send({
        catalogueBookId: bookPy1._id.toString(),
        rating: 5,
      });

      const recRes = await agentA.get('/api/recommendations');
      assert.equal(recRes.status, 200);
      assert.equal(recRes.body.data.hasPersonalization, true);
      // Should recommend Fluent Python first and NOT include already-added Python Crash Course
      assert.equal(recRes.body.data.items[0].title, 'Fluent Python');
      assert.equal(
        recRes.body.data.items.some((b) => b._id === bookPy1._id.toString()),
        false
      );

      // Similar books
      const simRes = await agentA.get(`/api/recommendations/similar/${bookPy1._id}`);
      assert.equal(simRes.status, 200);
      assert.equal(simRes.body.data.items[0].title, 'Fluent Python');

      // Popular & Trending use real data
      const popRes = await agentA.get('/api/recommendations/popular');
      assert.equal(popRes.status, 200);
      assert.equal(popRes.body.data.items[0].title, 'Python Crash Course');

      const trendRes = await agentA.get('/api/recommendations/trending');
      assert.equal(trendRes.status, 200);
      assert.equal(trendRes.body.data.items[0].recentReaders, 1);

      // Dismiss Fluent Python -> excluded for User A
      const dismissRes = await agentA.post(
        `/api/recommendations/${bookPy2._id}/dismiss`
      );
      assert.equal(dismissRes.status, 200);

      const recAfterDismiss = await agentA.get('/api/recommendations');
      assert.equal(
        recAfterDismiss.body.data.items.some((b) => b._id === bookPy2._id.toString()),
        false
      );

      // Still visible to User B (isolated dismissals)
      const bRecs = await agentB.get('/api/recommendations');
      assert.equal(
        bRecs.body.data.items.some((b) => b._id === bookPy2._id.toString()),
        true
      );
    });

    it('tracks reading challenges and awards achievements without duplicates', async () => {
      const chRes = await agentA.get('/api/challenges');
      assert.equal(chRes.status, 200);
      assert.ok(chRes.body.data.items.length >= 5);

      const firstChallenge = chRes.body.data.items[0];
      const joinRes = await agentA.post(`/api/challenges/${firstChallenge.id}/join`);
      assert.equal(joinRes.status, 201);

      const mineRes = await agentA.get('/api/my-challenges');
      assert.equal(mineRes.status, 200);
      assert.equal(mineRes.body.data.items.length, 1);

      const leaveRes = await agentA.delete(`/api/challenges/${firstChallenge.id}/leave`);
      assert.equal(leaveRes.status, 200);

      // User A completed 1 book -> earns "First Book" badge
      const achRes = await agentA.get('/api/achievements');
      assert.equal(achRes.status, 200);
      const firstBookBadge = achRes.body.data.items.find(
        (a) => a.slug === 'first-book'
      );
      assert.equal(firstBookBadge.earned, true);

      // Calling again does not duplicate
      const myAchRes = await agentA.get('/api/my-achievements');
      assert.equal(myAchRes.body.data.items.length, 1);

      // User B has 0 earned badges
      const bAch = await agentB.get('/api/my-achievements');
      assert.equal(bAch.body.data.items.length, 0);
    });

    it('returns calendar, daily details, activity timeline, and statistics isolated per user', async () => {
      await agentA.post('/api/reading-sessions').send({
        bookTitle: 'Python Crash Course',
        date: '2026-12-20',
        durationMinutes: 45,
        pagesRead: 30,
        notes: 'Chapters 1-2',
      });

      const calRes = await agentA.get('/api/reading-calendar?year=2026&month=12');
      assert.equal(calRes.status, 200);
      assert.ok(calRes.body.data.monthDays.some((d) => d.date === '2026-12-20'));

      const dayRes = await agentA.get('/api/reading-calendar/day/2026-12-20');
      assert.equal(dayRes.status, 200);
      assert.equal(dayRes.body.data.summary.totalMinutes, 45);
      assert.equal(dayRes.body.data.summary.totalPages, 30);

      // User B sees 0 sessions on 2026-12-20
      const bDay = await agentB.get('/api/reading-calendar/day/2026-12-20');
      assert.equal(bDay.status, 200);
      assert.equal(bDay.body.data.sessions.length, 0);

      // Invalid date rejected
      const badDate = await agentA.get('/api/reading-calendar/day/not-a-date');
      assert.equal(badDate.status, 400);

      const actRes = await agentA.get('/api/reading-activity?from=2026-12-01&to=2026-12-31');
      assert.equal(actRes.status, 200);
      assert.ok(actRes.body.data.items.length >= 2);

      const statRes = await agentA.get('/api/reading-statistics?year=2026');
      assert.equal(statRes.status, 200);
      assert.equal(statRes.body.data.totalReadingDays, 1);
      assert.equal(statRes.body.data.totalMinutes, 45);
      assert.equal(statRes.body.data.booksCompleted, 1);

      // Keep lint/ref happy
      assert.ok(bookFic._id);
    });
  }
);
