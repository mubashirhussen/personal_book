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
const { ReadingGoal } = await import('../src/models/ReadingGoal.js');
const { ReadingSession } = await import('../src/models/ReadingSession.js');
const { BookRating } = await import('../src/models/BookRating.js');
const { BookReview } = await import('../src/models/BookReview.js');
const { BookNote } = await import('../src/models/BookNote.js');
const { BookHighlight } = await import('../src/models/BookHighlight.js');

const app = createApp();
const testMongoUri = process.env.TEST_MONGODB_URI;

describe(
  'Admin, Goals & Community integration tests (requires TEST_MONGODB_URI)',
  { skip: !testMongoUri },
  () => {
    const userAAgent = request.agent(app);
    const userBAgent = request.agent(app);
    const adminAgent = request.agent(app);

    let seededBookId;
    let userAReadingRecordId;

    before(async () => {
      await mongoose.connect(testMongoUri);
      await Promise.all([
        User.deleteMany({}),
        Book.deleteMany({}),
        CatalogueBook.deleteMany({}),
        UserBook.deleteMany({}),
        ReadingGoal.deleteMany({}),
        ReadingSession.deleteMany({}),
        BookRating.deleteMany({}),
        BookReview.deleteMany({}),
        BookNote.deleteMany({}),
        BookHighlight.deleteMany({}),
      ]);

      // Register User A attempting self-promotion to admin (must remain 'user')
      const regA = await userAAgent.post('/api/auth/register').send({
        name: 'Alice User',
        email: 'alice-feat@example.com',
        password: 'StrongPassword123!',
        role: 'admin',
      });
      assert.equal(regA.status, 201);
      assert.equal(regA.body.data.user.role, 'user');

      const regB = await userBAgent.post('/api/auth/register').send({
        name: 'Bob User',
        email: 'bob-feat@example.com',
        password: 'StrongPassword123!',
      });
      assert.equal(regB.status, 201);

      // Admin user created directly in DB (no public admin registration route)
      await adminAgent.post('/api/auth/register').send({
        name: 'Site Admin',
        email: 'admin-feat@example.com',
        password: 'StrongPassword123!',
      });
      await User.updateOne(
        { email: 'admin-feat@example.com' },
        { $set: { role: 'admin' } }
      );
    });

    after(async () => {
      await Promise.all([
        User.deleteMany({}),
        Book.deleteMany({}),
        CatalogueBook.deleteMany({}),
        UserBook.deleteMany({}),
        ReadingGoal.deleteMany({}),
        ReadingSession.deleteMany({}),
        BookRating.deleteMany({}),
        BookReview.deleteMany({}),
        BookNote.deleteMany({}),
        BookHighlight.deleteMany({}),
      ]);
      await mongoose.connection.close();
    });

    it('blocks regular users from admin APIs with 403', async () => {
      const dash = await userAAgent.get('/api/admin/dashboard');
      const imp = await userAAgent.post('/api/admin/catalogue/import').send({
        books: [{ title: 'X', author: 'Y', category: 'Data Science' }],
      });
      assert.equal(dash.status, 403);
      assert.equal(imp.status, 403);
    });

    it('allows admin to create, update, bulk import, and safely archive books', async () => {
      const createRes = await adminAgent.post('/api/admin/catalogue').send({
        title: 'Clean Architecture',
        author: 'Robert C. Martin',
        category: 'Programming and Software Development',
        publishedYear: 2017,
      });
      assert.equal(createRes.status, 201);
      seededBookId = createRes.body.data.book._id;

      // Bulk import with 1 new, 1 duplicate, 1 invalid
      const importRes = await adminAgent.post('/api/admin/catalogue/import').send({
        books: [
          {
            title: 'Deep Learning',
            author: 'Ian Goodfellow',
            category: 'Artificial Intelligence and Machine Learning',
            publishedYear: 2016,
          },
          {
            title: 'Clean Architecture',
            author: 'Robert C. Martin',
            category: 'Programming and Software Development',
          },
          {
            title: '',
            author: 'Missing Title',
            category: 'Data Science',
          },
        ],
      });
      assert.equal(importRes.status, 200);
      assert.equal(importRes.body.data.inserted, 1);
      assert.equal(importRes.body.data.failed, 1);

      // User A adds the book before admin deletes it
      const addRes = await userAAgent.post('/api/my-books').send({
        catalogueBookId: seededBookId,
        status: 'completed',
      });
      assert.equal(addRes.status, 201);
      userAReadingRecordId = addRes.body.data.item.id;

      // Admin delete must ARCHIVE (preserve UserBook), not hard-delete
      const delRes = await adminAgent.delete(`/api/admin/catalogue/${seededBookId}`);
      assert.equal(delRes.status, 200);
      assert.equal(delRes.body.data.action, 'archived');
      assert.equal(delRes.body.data.readingRecordCount, 1);

      // Public catalogue hides archived book
      const publicList = await userAAgent.get('/api/catalogue');
      assert.equal(
        publicList.body.data.items.some((b) => b._id === seededBookId),
        false
      );

      // User A's reading record is preserved
      const myBooks = await userAAgent.get('/api/my-books');
      assert.equal(myBooks.body.data.count, 1);

      // Admin restores the book
      const restoreRes = await adminAgent.patch(
        `/api/admin/catalogue/${seededBookId}/restore`
      );
      assert.equal(restoreRes.status, 200);
      assert.equal(restoreRes.body.data.book.isArchived, false);
    });

    it('tracks reading goals, sessions, streaks, and isolates users', async () => {
      const year = new Date().getFullYear();
      const month = new Date().getMonth() + 1;

      const goalRes = await userAAgent.post('/api/reading-goals').send({
        period: 'annual',
        year,
        target: 10,
      });
      assert.equal(goalRes.status, 201);
      const goalId = goalRes.body.data.goal._id;

      // User B cannot update User A's goal
      const bGoalUpdate = await userBAgent
        .put(`/api/reading-goals/${goalId}`)
        .send({ target: 99 });
      assert.equal(bGoalUpdate.status, 404);

      // Log 2 consecutive reading days (today and yesterday)
      const s1 = await userAAgent.post('/api/reading-sessions').send({
        bookTitle: 'Clean Architecture',
        date: '2026-12-19',
        durationMinutes: 40,
        pagesRead: 35,
      });
      const s2 = await userAAgent.post('/api/reading-sessions').send({
        bookTitle: 'Clean Architecture',
        date: '2026-12-20',
        durationMinutes: 50,
        pagesRead: 45,
      });
      assert.equal(s1.status, 201);
      assert.equal(s2.status, 201);

      // User B cannot delete User A's session
      const bDelSess = await userBAgent.delete(
        `/api/reading-sessions/${s1.body.data.session._id}`
      );
      assert.equal(bDelSess.status, 404);

      const progRes = await userAAgent.get(
        `/api/reading-progress?year=${year}&month=${month}&today=2026-12-20`
      );
      assert.equal(progRes.status, 200);
      assert.equal(progRes.body.data.counts.totalCompleted, 1);
      assert.equal(progRes.body.data.annualGoal.percentage, 10);
      assert.equal(progRes.body.data.streaks.currentStreak, 2);
      assert.equal(progRes.body.data.streaks.longestStreak, 2);
      assert.equal(progRes.body.data.sessionsSummary.totalMinutes, 90);
      assert.equal(progRes.body.data.sessionsSummary.totalPages, 80);
    });

    it('handles ratings average, review privacy, private notes, and highlights', async () => {
      // Ratings: 5 and 3 -> average 4
      await userAAgent.post('/api/ratings').send({
        catalogueBookId: seededBookId,
        rating: 5,
      });
      const rateB = await userBAgent.post('/api/ratings').send({
        catalogueBookId: seededBookId,
        rating: 3,
      });
      assert.equal(rateB.status, 200);
      assert.equal(rateB.body.data.averageRating, 4);
      assert.equal(rateB.body.data.ratingCount, 2);

      // Private review (default) hidden from User B
      const revRes = await userAAgent.post('/api/reviews').send({
        catalogueBookId: seededBookId,
        content: 'Thoughtful architecture guide.',
      });
      assert.equal(revRes.status, 201);
      assert.equal(revRes.body.data.review.isPublic, false);
      const revId = revRes.body.data.review.id;

      const bReviewsHidden = await userBAgent.get(
        `/api/reviews/book/${seededBookId}`
      );
      assert.equal(bReviewsHidden.body.data.reviews.length, 0);

      // Make public -> visible to User B
      await userAAgent.put(`/api/reviews/${revId}`).send({ isPublic: true });
      const bReviewsVisible = await userBAgent.get(
        `/api/reviews/book/${seededBookId}`
      );
      assert.equal(bReviewsVisible.body.data.reviews.length, 1);

      // Private notes isolated
      const noteRes = await userAAgent.post('/api/notes').send({
        catalogueBookId: seededBookId,
        title: 'DIP',
        content: 'Depend on abstractions, not concretions.',
        pageNumber: 87,
      });
      assert.equal(noteRes.status, 201);
      const bNotes = await userBAgent.get(`/api/notes/book/${seededBookId}`);
      assert.equal(bNotes.body.data.notes.length, 0);
      const bDelNote = await userBAgent.delete(
        `/api/notes/${noteRes.body.data.note._id}`
      );
      assert.equal(bDelNote.status, 404);

      // Private highlights isolated
      const hlRes = await userAAgent.post('/api/highlights').send({
        catalogueBookId: seededBookId,
        text: 'A good architect maximizes the number of decisions not made.',
        pageNumber: 138,
      });
      assert.equal(hlRes.status, 201);
      const bHl = await userBAgent.get(`/api/highlights/book/${seededBookId}`);
      assert.equal(bHl.body.data.highlights.length, 0);

      // Sanity check User A reading record still intact
      assert.ok(userAReadingRecordId);
    });
  }
);
