'use client';

import {
  BookOpen,
  EyeOff,
  Flame,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { myBooksApi, recommendationsApi } from '@/lib/api';

function RecommendationCard({ book, onAdd, onDismiss, showDismiss, metaLabel }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4">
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
          <p className="mt-0.5 line-clamp-1 text-xs text-stone-600">{book.author}</p>
          {(book.reason || metaLabel) && (
            <p className="mt-1.5 text-[11px] text-amber-800">
              {metaLabel || book.reason}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-3">
        <button
          type="button"
          onClick={() => onAdd(book._id)}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-50 hover:bg-stone-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Want to Read
        </button>
        {showDismiss && (
          <button
            type="button"
            onClick={() => onDismiss(book._id)}
            aria-label={`Dismiss ${book.title}`}
            className="inline-flex items-center justify-center rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-500 hover:bg-stone-50 hover:text-stone-800"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </article>
  );
}

export default function DiscoverPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [forYou, setForYou] = useState([]);
  const [hasPersonalization, setHasPersonalization] = useState(false);
  const [popular, setPopular] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  function flashSuccess(msg) {
    setSuccess(msg);
    window.setTimeout(() => setSuccess((c) => (c === msg ? '' : c)), 3000);
  }

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [recRes, popRes, trendRes] = await Promise.all([
        recommendationsApi.forYou(9),
        recommendationsApi.popular(6),
        recommendationsApi.trending(6),
      ]);
      setForYou(recRes?.data?.items || []);
      setHasPersonalization(Boolean(recRes?.data?.hasPersonalization));
      setPopular(popRes?.data?.items || []);
      setTrending(trendRes?.data?.items || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not load recommendations.');
    } finally {
      setLoading(false);
    }
  }, [user, router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleAdd(bookId) {
    try {
      await myBooksApi.add({ catalogueBookId: bookId, status: 'want-to-read' });
      setForYou((prev) => prev.filter((b) => b._id !== bookId));
      flashSuccess('Added to your Want to Read list.');
    } catch (err) {
      setError(err.message || 'Could not add book.');
    }
  }

  async function handleDismiss(bookId) {
    try {
      await recommendationsApi.dismiss(bookId);
      setForYou((prev) => prev.filter((b) => b._id !== bookId));
      flashSuccess('Recommendation dismissed.');
    } catch (err) {
      setError(err.message || 'Could not dismiss recommendation.');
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

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              Discover Books
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Transparent rule-based recommendations driven by your real reading history and ratings.
            </p>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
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
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <h2 className="text-lg font-semibold text-stone-900">
                  Recommended for You
                </h2>
              </div>
              {!hasPersonalization && (
                <p className="mb-3 text-xs text-stone-500">
                  Add or rate a few books from the Book Catalogue to personalize these suggestions.
                </p>
              )}
              {forYou.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
                  No recommendations available right now.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {forYou.map((book) => (
                    <RecommendationCard
                      key={book._id}
                      book={book}
                      showDismiss
                      onAdd={handleAdd}
                      onDismiss={handleDismiss}
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-600" />
                <h2 className="text-lg font-semibold text-stone-900">
                  Popular Books
                </h2>
              </div>
              {popular.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-200 bg-white p-6 text-sm text-stone-500">
                  Not enough reader ratings or activity yet to rank popular books.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {popular.map((book) => (
                    <RecommendationCard
                      key={book._id}
                      book={book}
                      onAdd={handleAdd}
                      metaLabel={
                        book.ratingCount > 0
                          ? `Avg ${book.averageRating}/5 · ${book.readerCount} reader(s)`
                          : `${book.readerCount} reader(s)`
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-sky-600" />
                <h2 className="text-lg font-semibold text-stone-900">
                  Trending (Last 30 Days)
                </h2>
              </div>
              {trending.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-200 bg-white p-6 text-sm text-stone-500">
                  No recent reading activity in the last 30 days yet.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {trending.map((book) => (
                    <RecommendationCard
                      key={book._id}
                      book={book}
                      onAdd={handleAdd}
                      metaLabel={`${book.recentReaders} active reader(s) recently`}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
