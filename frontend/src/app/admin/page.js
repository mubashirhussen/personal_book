'use client';

import {
  Archive,
  Loader2,
  Plus,
  RotateCcw,
  Shield,
  Upload,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { adminApi } from '@/lib/api';

const CATEGORIES = [
  'Programming and Software Development',
  'Artificial Intelligence and Machine Learning',
  'Data Science',
  'Cybersecurity',
  'Engineering and Technology',
  'Business and Management',
  'Personal Development',
  'Science and Mathematics',
  'History and Biography',
  'Fiction and Literature',
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [dashboard, setDashboard] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [publishedYear, setPublishedYear] = useState('');
  const [isbn, setIsbn] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [description, setDescription] = useState('');

  const [importJson, setImportJson] = useState('');
  const [importSummary, setImportSummary] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    } else if (!authLoading && user && user.role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [authLoading, user, router]);

  function flashSuccess(msg) {
    setSuccess(msg);
    window.setTimeout(() => setSuccess((c) => (c === msg ? '' : c)), 4000);
  }

  const loadAdminData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    setError('');
    try {
      const [dashRes, listRes] = await Promise.all([
        adminApi.dashboard(),
        adminApi.listCatalogue({ includeArchived, limit: 30 }),
      ]);
      setDashboard(dashRes?.data || null);
      setBooks(listRes?.data?.items || []);
    } catch (err) {
      setError(err.message || 'Could not load admin data.');
    } finally {
      setLoading(false);
    }
  }, [user, includeArchived]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  async function handleCreateBook(e) {
    e.preventDefault();
    setError('');
    try {
      await adminApi.createBook({
        title: title.trim(),
        author: author.trim(),
        category,
        description: description.trim(),
        isbn: isbn.trim() || null,
        publishedYear: publishedYear ? Number(publishedYear) : null,
        coverImage: coverImage.trim() || null,
      });
      setTitle('');
      setAuthor('');
      setPublishedYear('');
      setIsbn('');
      setCoverImage('');
      setDescription('');
      flashSuccess('Catalogue book added.');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Could not create book.');
    }
  }

  async function handleArchiveOrDelete(book) {
    if (
      !window.confirm(
        `Safely remove "${book.title}"? Books with user reading records will be archived instead of deleted.`
      )
    ) {
      return;
    }
    setError('');
    try {
      const res = await adminApi.archiveOrDelete(book._id);
      flashSuccess(res?.message || 'Operation completed.');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Could not remove book.');
    }
  }

  async function handleRestore(bookId) {
    try {
      await adminApi.restoreBook(bookId);
      flashSuccess('Book restored to catalogue.');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Could not restore book.');
    }
  }

  async function handleBulkImport(e) {
    e.preventDefault();
    setError('');
    setImportSummary(null);
    let parsed;
    try {
      parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        throw new Error('JSON must be an array of book objects.');
      }
    } catch (err) {
      setError(err.message || 'Invalid JSON array.');
      return;
    }

    try {
      const res = await adminApi.bulkImport(parsed);
      setImportSummary(res?.data || null);
      flashSuccess('Bulk import finished.');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Bulk import failed.');
    }
  }

  if (authLoading || !user || user.role !== 'admin') {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-stone-500" />
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Shield className="h-6 w-6 text-stone-900" />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              Admin Catalogue Management
            </h1>
            <p className="text-sm text-stone-600">
              Add, archive, restore, and bulk-import shared catalogue titles safely.
            </p>
          </div>
        </div>

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-stone-400" />
          </div>
        ) : (
          <>
            {/* Overview Stats */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Active Books</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {dashboard?.totalBooks ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Archived Books</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {dashboard?.archivedBooks ?? 0}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Categories</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {dashboard?.totalCategories ?? 10}
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">Missing Covers</p>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {dashboard?.dataQuality?.missingCover ?? 0}
                </p>
              </div>
            </section>

            {/* Add Book + Bulk Import */}
            <section className="grid gap-4 lg:grid-cols-2">
              <form
                onSubmit={handleCreateBook}
                className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5"
              >
                <h2 className="text-base font-semibold text-stone-900">
                  Add Catalogue Book
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <input
                  type="text"
                  required
                  placeholder="Author"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="ISBN (optional)"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                  <input
                    type="number"
                    placeholder="Year (optional)"
                    value={publishedYear}
                    onChange={(e) => setPublishedYear(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                </div>
                <input
                  type="url"
                  placeholder="Cover Image URL (optional)"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <textarea
                  rows={2}
                  placeholder="Short description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800"
                >
                  <Plus className="h-4 w-4" />
                  Add Book
                </button>
              </form>

              <form
                onSubmit={handleBulkImport}
                className="flex flex-col space-y-3 rounded-2xl border border-stone-200 bg-white p-5"
              >
                <h2 className="text-base font-semibold text-stone-900">
                  Bulk Import (JSON Array)
                </h2>
                <textarea
                  rows={9}
                  placeholder='[{"title":"...","author":"...","category":"Data Science","publishedYear":2022}]'
                  value={importJson}
                  onChange={(e) => setImportJson(e.target.value)}
                  className="w-full flex-1 rounded-xl border border-stone-300 p-3 font-mono text-xs outline-none focus:border-stone-900"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
                >
                  <Upload className="h-4 w-4" />
                  Run Bulk Import
                </button>
                {importSummary && (
                  <p className="rounded-lg bg-stone-50 p-2.5 text-xs text-stone-700">
                    Inserted: <strong>{importSummary.inserted}</strong> · Updated:{' '}
                    <strong>{importSummary.updated}</strong> · Skipped:{' '}
                    <strong>{importSummary.skipped}</strong> · Failed:{' '}
                    <strong>{importSummary.failed}</strong>
                  </p>
                )}
              </form>
            </section>

            {/* Recent Management Table */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-stone-900">
                  Recent Catalogue Entries
                </h2>
                <label className="inline-flex items-center gap-2 text-xs text-stone-600">
                  <input
                    type="checkbox"
                    checked={includeArchived}
                    onChange={(e) => setIncludeArchived(e.target.checked)}
                  />
                  Show archived
                </label>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500">
                      <th className="py-2 pr-3 font-medium">Title</th>
                      <th className="py-2 pr-3 font-medium">Author</th>
                      <th className="py-2 pr-3 font-medium">Category</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {books.map((b) => (
                      <tr key={b._id}>
                        <td className="py-2.5 pr-3 font-medium text-stone-900">
                          {b.title}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">{b.author}</td>
                        <td className="py-2.5 pr-3 text-stone-600">{b.category}</td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              b.isArchived
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {b.isArchived ? 'Archived' : 'Active'}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          {b.isArchived ? (
                            <button
                              type="button"
                              onClick={() => handleRestore(b._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 text-stone-700 hover:bg-stone-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleArchiveOrDelete(b)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-red-700 hover:bg-red-50"
                            >
                              <Archive className="h-3 w-3" />
                              Archive/Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
