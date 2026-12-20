'use client';

import { Globe, Loader2, Lock, MessageSquare, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { reviewsApi } from '@/lib/api';

export default function ReviewsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  const loadReviews = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const res = await reviewsApi.mine();
      setReviews(res?.data?.reviews || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not load your reviews.');
    } finally {
      setLoading(false);
    }
  }, [user, router]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function toggleVisibility(review) {
    try {
      await reviewsApi.update(review.id, { isPublic: !review.isPublic });
      setReviews((prev) =>
        prev.map((r) =>
          r.id === review.id ? { ...r, isPublic: !r.isPublic } : r
        )
      );
    } catch (err) {
      setError(err.message || 'Could not update visibility.');
    }
  }

  async function handleDelete(reviewId) {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await reviewsApi.remove(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      setError(err.message || 'Could not delete review.');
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

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              My Reviews
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Manage your book reviews and control whether each one is private or public.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800"
          >
            Browse Catalogue
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-stone-400" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-stone-300" />
            <h2 className="mt-3 text-base font-medium text-stone-900">
              No reviews written yet
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Open any book in the Book Catalogue to leave a rating, review, note, or highlight.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-stone-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-stone-900">
                      {review.book?.title || 'Catalogue Book'}
                    </h2>
                    <p className="text-xs text-stone-500">
                      {review.book?.author}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(review)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                        review.isPublic
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-stone-200 bg-stone-50 text-stone-600'
                      }`}
                    >
                      {review.isPublic ? (
                        <Globe className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      {review.isPublic ? 'Public' : 'Private'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(review.id)}
                      aria-label="Delete review"
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  {review.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
