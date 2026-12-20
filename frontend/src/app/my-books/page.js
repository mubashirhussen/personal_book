'use client';

import { Bookmark, BookOpen, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { myBooksApi } from '@/lib/api';
import { BOOK_STATUS_OPTIONS } from '@/lib/constants';

const SECTIONS = [
  { key: 'want-to-read', title: 'Want to Read' },
  { key: 'reading', title: 'Currently Reading' },
  { key: 'completed', title: 'Completed' },
];

export default function MyBooksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  function showSuccess(message) {
    setSuccessMessage(message);
    window.setTimeout(() => {
      setSuccessMessage((current) => (current === message ? '' : current));
    }, 3000);
  }

  const loadMyBooks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const res = await myBooksApi.list();
      setItems(res?.data?.items || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Unable to load your reading list.');
    } finally {
      setLoading(false);
    }
  }, [user, router]);

  useEffect(() => {
    loadMyBooks();
  }, [loadMyBooks]);

  async function handleStatusChange(recordId, newStatus) {
    setBusyId(recordId);
    setError('');
    try {
      await myBooksApi.updateStatus(recordId, newStatus);
      setItems((prev) =>
        prev.map((item) =>
          item.id === recordId ? { ...item, status: newStatus } : item
        )
      );
      showSuccess('Reading status updated.');
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not update reading status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(recordId, title) {
    const confirmed = window.confirm(
      `Remove "${title}" from your personal reading list?`
    );
    if (!confirmed) return;

    setBusyId(recordId);
    setError('');
    try {
      await myBooksApi.remove(recordId);
      setItems((prev) => prev.filter((item) => item.id !== recordId));
      showSuccess('Removed from your personal reading list.');
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not remove book.');
    } finally {
      setBusyId(null);
    }
  }

  if (authLoading || !user) {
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
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              My Books
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Your personal catalogue reading list grouped by reading status.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 transition hover:bg-stone-800"
          >
            Browse Catalogue
          </Link>
        </div>

        {successMessage && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-stone-400" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <Bookmark className="mx-auto h-8 w-8 text-stone-300" />
            <h2 className="mt-3 text-base font-medium text-stone-900">
              Your reading list is empty
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Explore the Book Catalogue to add titles you want to read.
            </p>
            <Link
              href="/catalogue"
              className="mt-4 inline-flex items-center rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800"
            >
              Open Book Catalogue
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {SECTIONS.map((section) => {
              const sectionItems = items.filter(
                (item) => item.status === section.key
              );
              return (
                <section key={section.key} aria-label={section.title}>
                  <div className="mb-3 flex items-center gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-stone-900">
                      {section.title}
                    </h2>
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600">
                      {sectionItems.length}
                    </span>
                  </div>

                  {sectionItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-stone-200 bg-white/60 px-4 py-6 text-sm text-stone-500">
                      No books in {section.title}.
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {sectionItems.map((record) => {
                        const book = record.book || {};
                        const isBusy = busyId === record.id;
                        return (
                          <article
                            key={record.id}
                            className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4"
                          >
                            <div className="flex items-start gap-3.5">
                              <div className="h-24 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
                                {book.coverImage ? (
                                  <img
                                    src={book.coverImage}
                                    alt={`Cover of ${book.title}`}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-stone-400">
                                    <BookOpen className="h-5 w-5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-1 text-[11px] font-medium uppercase tracking-wide text-stone-500">
                                  {book.category}
                                </p>
                                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-stone-900">
                                  {book.title}
                                </h3>
                                <p className="mt-0.5 line-clamp-1 text-xs text-stone-600">
                                  {book.author}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
                              <select
                                aria-label={`Change reading status for ${book.title}`}
                                value={record.status}
                                disabled={isBusy}
                                onChange={(e) =>
                                  handleStatusChange(record.id, e.target.value)
                                }
                                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 outline-none focus:border-stone-900 disabled:opacity-60"
                              >
                                {BOOK_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.value === 'reading'
                                      ? 'Currently Reading'
                                      : opt.label}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleRemove(record.id, book.title)
                                }
                                aria-label={`Remove ${book.title}`}
                                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
