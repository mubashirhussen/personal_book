import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-that-is-at-least-32-characters-long';
process.env.JWT_EXPIRES_IN = '1h';
process.env.FRONTEND_URL = 'http://localhost:3000';

const { createApp } = await import('../src/app.js');
const { normalizeTags } = await import('../src/utils/normalizeTags.js');
const { signToken, verifyToken } = await import('../src/utils/token.js');
const { User } = await import('../src/models/User.js');
const { Book } = await import('../src/models/Book.js');
const { CatalogueBook } = await import('../src/models/CatalogueBook.js');
const { UserBook } = await import('../src/models/UserBook.js');

const app = createApp();

describe('Utility tests', () => {
  it('normalizeTags trims, lowercases, removes empties, and deduplicates', () => {
    const result = normalizeTags(['  Sci-Fi ', 'sci-fi', '', '  ', 'Fiction', 'FICTION', 123]);
    assert.deepEqual(result, ['sci-fi', 'fiction']);
  });

  it('signToken and verifyToken round-trip user id with minimal payload', () => {
    const token = signToken('507f1f77bcf86cd799439011');
    const decoded = verifyToken(token);
    assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
    assert.equal(decoded.password, undefined);
    assert.equal(decoded.email, undefined);
  });
});

describe('HTTP & security middleware tests (no DB required)', () => {
  it('GET /api/health returns 503 when database is disconnected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 503);
    assert.equal(res.body.success, false);
    assert.equal(res.body.database, 'disconnected');
  });

  it('unknown route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/);
  });

  it('malformed JSON body returns 400 JSON error', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{ invalid json');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Invalid JSON payload.');
  });

  it('POST /api/auth/register rejects invalid fields with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.equal(res.body.errors.length, 3);
  });

  it('GET /api/auth/me without cookie returns 401', async () => {
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('GET /api/books with invalid JWT returns 401', async () => {
    const res = await request(app)
      .get('/api/books')
      .set('Cookie', ['token=invalid.jwt.token']);
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('GET /api/dashboard with expired JWT returns 401', async () => {
    const expiredToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439011' },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '-1s' }
    );
    const res = await request(app)
      .get('/api/dashboard')
      .set('Cookie', [`token=${expiredToken}`]);
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /expired/i);
  });

  it('POST /api/auth/logout clears auth cookie and returns 200', async () => {
    const res = await request(app).post('/api/auth/logout');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    const setCookie = res.headers['set-cookie']?.[0] || '';
    assert.match(setCookie, /token=;/);
  });

  it('sets Helmet security headers', async () => {
    const res = await request(app).get('/api/health');
    assert.ok(res.headers['x-content-type-options']);
  });
});

const testMongoUri = process.env.TEST_MONGODB_URI;

describe(
  'Database integration tests (requires TEST_MONGODB_URI)',
  { skip: !testMongoUri },
  () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);
    let userABookId;

    before(async () => {
      await mongoose.connect(testMongoUri);
      await User.deleteMany({});
      await Book.deleteMany({});
      await UserBook.deleteMany({});
      await CatalogueBook.deleteMany({});
    });

    after(async () => {
      await User.deleteMany({});
      await Book.deleteMany({});
      await UserBook.deleteMany({});
      await CatalogueBook.deleteMany({});
      await mongoose.connection.close();
    });

    it('GET /api/health returns 200 when database is connected', async () => {
      const res = await request(app).get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.database, 'connected');
    });

    it('registers User A and User B without returning password hashes', async () => {
      const resA = await agentA.post('/api/auth/register').send({
        name: 'Alice Reader',
        email: 'Alice@Example.com',
        password: 'StrongPassword123!',
      });
      assert.equal(resA.status, 201);
      assert.equal(resA.body.data.user.email, 'alice@example.com');
      assert.equal(resA.body.data.user.password, undefined);

      const resB = await agentB.post('/api/auth/register').send({
        name: 'Bob Reader',
        email: 'bob@example.com',
        password: 'StrongPassword123!',
      });
      assert.equal(resB.status, 201);
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Duplicate',
        email: 'alice@example.com',
        password: 'StrongPassword123!',
      });
      assert.equal(res.status, 409);
    });

    it('returns generic 401 for wrong password and unknown email', async () => {
      const wrongPass = await request(app).post('/api/auth/login').send({
        email: 'alice@example.com',
        password: 'WrongPassword!',
      });
      const unknownEmail = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'WrongPassword!',
      });
      assert.equal(wrongPass.status, 401);
      assert.equal(unknownEmail.status, 401);
      assert.equal(wrongPass.body.message, unknownEmail.body.message);
    });

    it('creates books for User A with normalized tags and ignores spoofed userId', async () => {
      const res = await agentA.post('/api/books').send({
        title: 'Dune',
        author: 'Frank Herbert',
        tags: [' Sci-Fi ', 'classic', 'SCI-FI'],
        status: 'reading',
        userId: '507f1f77bcf86cd799439011',
      });
      assert.equal(res.status, 201);
      userABookId = res.body.data.book._id;
      assert.deepEqual(res.body.data.book.tags, ['sci-fi', 'classic']);
      assert.notEqual(res.body.data.book.userId, '507f1f77bcf86cd799439011');
    });

    it('filters books by status and tag combined', async () => {
      await agentA.post('/api/books').send({
        title: 'Clean Code',
        author: 'Robert C. Martin',
        tags: ['technology', 'software'],
        status: 'completed',
      });

      const res = await agentA.get('/api/books?status=reading&tag=sci-fi');
      assert.equal(res.status, 200);
      assert.equal(res.body.data.count, 1);
      assert.equal(res.body.data.books[0].title, 'Dune');
    });

    it('prevents User B from reading, updating, or deleting User A book (404)', async () => {
      const getRes = await agentB.get(`/api/books/${userABookId}`);
      const putRes = await agentB
        .put(`/api/books/${userABookId}`)
        .send({ status: 'completed' });
      const delRes = await agentB.delete(`/api/books/${userABookId}`);

      assert.equal(getRes.status, 404);
      assert.equal(putRes.status, 404);
      assert.equal(delRes.status, 404);
    });

    it('returns isolated dashboard stats with zero counts for missing statuses', async () => {
      const resA = await agentA.get('/api/dashboard');
      assert.equal(resA.status, 200);
      assert.equal(resA.body.data.total, 2);
      assert.equal(resA.body.data.counts.wantToRead, 0);
      assert.equal(resA.body.data.counts.reading, 1);
      assert.equal(resA.body.data.counts.completed, 1);

      const resB = await agentB.get('/api/dashboard');
      assert.equal(resB.status, 200);
      assert.equal(resB.body.data.total, 0);
    });

    it('rejects invalid ObjectId with 400', async () => {
      const res = await agentA.get('/api/books/not-an-object-id');
      assert.equal(res.status, 400);
    });

    it('deletes User A book successfully', async () => {
      const res = await agentA.delete(`/api/books/${userABookId}`);
      assert.equal(res.status, 200);
    });

    it('supports catalogue listing, search, category/status filters, pagination, and user isolation', async () => {
      const [catBook1, catBook2, catBook3] = await CatalogueBook.create([
        {
          title: 'Designing Data-Intensive Applications',
          author: 'Martin Kleppmann',
          category: 'Data Science',
          description: 'Reliable, scalable, and maintainable systems.',
          publishedYear: 2017,
          sourceKey: 'designing data intensive applications::martin kleppmann',
        },
        {
          title: 'The Pragmatic Programmer',
          author: 'Andrew Hunt',
          category: 'Programming and Software Development',
          description: 'Journey to mastery.',
          publishedYear: 1999,
          sourceKey: 'the pragmatic programmer::andrew hunt',
        },
        {
          title: 'Dune',
          author: 'Frank Herbert',
          category: 'Fiction and Literature',
          description: 'Epic science fiction novel.',
          publishedYear: 1965,
          sourceKey: 'dune::frank herbert',
        },
      ]);

      // Categories endpoint
      const catRes = await agentA.get('/api/catalogue/categories');
      assert.equal(catRes.status, 200);
      assert.equal(catRes.body.data.totalBooks, 3);

      // Pagination
      const page1 = await agentA.get('/api/catalogue?page=1&limit=2&sort=title');
      assert.equal(page1.status, 200);
      assert.equal(page1.body.data.items.length, 2);
      assert.equal(page1.body.data.pagination.total, 3);
      assert.equal(page1.body.data.pagination.totalPages, 2);

      // Search
      const searchRes = await agentA.get('/api/catalogue?q=kleppmann');
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.body.data.items.length, 1);
      assert.equal(searchRes.body.data.items[0].title, catBook1.title);

      // Add catalogue book for User A
      const addRes = await agentA.post('/api/my-books').send({
        catalogueBookId: catBook1._id.toString(),
        status: 'want-to-read',
      });
      assert.equal(addRes.status, 201);
      const userARecordId = addRes.body.data.item.id;

      // Duplicate add prevented (409)
      const dupRes = await agentA.post('/api/my-books').send({
        catalogueBookId: catBook1._id.toString(),
      });
      assert.equal(dupRes.status, 409);

      // Update status to reading
      const patchRes = await agentA
        .patch(`/api/my-books/${userARecordId}/status`)
        .send({ status: 'reading' });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.body.data.item.status, 'reading');

      // Filter catalogue by category + status combined
      const comboRes = await agentA.get(
        '/api/catalogue?category=Data%20Science&status=reading'
      );
      assert.equal(comboRes.status, 200);
      assert.equal(comboRes.body.data.items.length, 1);

      // User B isolation: cannot see in /my-books, cannot update or delete User A's record
      const bList = await agentB.get('/api/my-books');
      assert.equal(bList.status, 200);
      assert.equal(bList.body.data.count, 0);

      const bPatch = await agentB
        .patch(`/api/my-books/${userARecordId}/status`)
        .send({ status: 'completed' });
      assert.equal(bPatch.status, 404);

      const bDelete = await agentB.delete(`/api/my-books/${userARecordId}`);
      assert.equal(bDelete.status, 404);

      // Dashboard reflects User A's catalogue reading list (1 reading) and User B has 0
      const dashA = await agentA.get('/api/dashboard');
      assert.equal(dashA.status, 200);
      assert.equal(dashA.body.data.catalogueReadingList.total, 1);
      assert.equal(dashA.body.data.catalogueReadingList.counts.reading, 1);

      const dashB = await agentB.get('/api/dashboard');
      assert.equal(dashB.status, 200);
      assert.equal(dashB.body.data.catalogueReadingList.total, 0);

      // Single book detail
      const detailRes = await agentA.get(`/api/catalogue/${catBook2._id}`);
      assert.equal(detailRes.status, 200);
      assert.equal(detailRes.body.data.book.readingRecord, null);

      // Add another and remove first
      await agentA.post('/api/my-books').send({
        catalogueBookId: catBook3._id.toString(),
        status: 'completed',
      });
      const delRes = await agentA.delete(`/api/my-books/${userARecordId}`);
      assert.equal(delRes.status, 200);
    });
  }
);
