'use client';

import { Bookmark, BookOpen, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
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
        <Loader2 className="h-6 w-6 animate-spin text-[#6c726c]" />
      </main>
    );
  }

  return (
    <AppShell>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#242824]">
              My Books
            </h1>
            <p className="mt-1 text-sm text-[#6c726c]">
              Your personal catalogue reading list grouped by reading status.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center justify-center rounded-xl bg-[#71866f] px-4 py-2 text-sm font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59]"
          >
            Browse Catalogue
          </Link>
        </div>

        {successMessage && (
          <div
            role="status"
            className="rounded-xl border border-[#c5d0c3] bg-[#e9eee8] px-4 py-3 text-sm text-[#495a47]"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#cdcdc5] bg-[#efefea] px-4 py-3 text-sm text-[#242824]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#e2e2dc] bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#8b908b]" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cdcdc5] bg-white px-6 py-16 text-center">
            <Bookmark className="mx-auto h-8 w-8 text-[#cdcdc5]" />
            <h2 className="mt-3 text-base font-medium text-[#242824]">
              Your reading list is empty
            </h2>
            <p className="mt-1 text-sm text-[#6c726c]">
              Explore the Book Catalogue to add titles you want to read.
            </p>
            <Link
              href="/catalogue"
              className="mt-4 inline-flex items-center rounded-xl bg-[#71866f] px-4 py-2 text-sm font-medium text-[#f7f7f4] hover:bg-[#5b6d59]"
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
                    <h2 className="text-lg font-semibold tracking-tight text-[#242824]">
                      {section.title}
                    </h2>
                    <span className="rounded-full bg-[#efefea] px-2.5 py-0.5 text-xs font-medium text-[#6c726c]">
                      {sectionItems.length}
                    </span>
                  </div>

                  {sectionItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#e2e2dc] bg-white/60 px-4 py-6 text-sm text-[#6c726c]">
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
                            className="flex flex-col justify-between rounded-2xl border border-[#e2e2dc] bg-white p-4"
                          >
                            <div className="flex items-start gap-3.5">
                              <div className="h-24 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e2e2dc] bg-[#efefea]">
                                {book.coverImage ? (
                                  <img
                                    src={book.coverImage}
                                    alt={`Cover of ${book.title}`}
                                    loading="lazy"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-[#8b908b]">
                                    <BookOpen className="h-5 w-5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-1 text-[11px] font-medium uppercase tracking-wide text-[#6c726c]">
                                  {book.category}
                                </p>
                                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-[#242824]">
                                  {book.title}
                                </h3>
                                <p className="mt-0.5 line-clamp-1 text-xs text-[#6c726c]">
                                  {book.author}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#efefea] pt-3">
                              <select
                                aria-label={`Change reading status for ${book.title}`}
                                value={record.status}
                                disabled={isBusy}
                                onChange={(e) =>
                                  handleStatusChange(record.id, e.target.value)
                                }
                                className="rounded-lg border border-[#e2e2dc] bg-[#f7f7f4] px-2.5 py-1 text-xs font-medium text-[#4a504a] outline-none focus:border-[#71866f] disabled:opacity-60"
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
                                className="rounded-lg p-1.5 text-[#8b908b] transition hover:bg-[#efefea] hover:text-[#242824] disabled:opacity-60"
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
    </AppShell>
  );
}
