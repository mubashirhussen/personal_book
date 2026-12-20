'use client';

import { Globe, Loader2, Lock, MessageSquare, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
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
        <Loader2 className="h-6 w-6 animate-spin text-[#6c726c]" />
      </main>
    );
  }

  return (
    <AppShell>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#242824]">
              My Reviews
            </h1>
            <p className="mt-1 text-sm text-[#6c726c]">
              Manage your book reviews and control whether each one is private or public.
            </p>
          </div>
          <Link
            href="/catalogue"
            className="inline-flex items-center justify-center rounded-xl bg-[#71866f] px-4 py-2 text-sm font-medium text-[#f7f7f4] hover:bg-[#5b6d59]"
          >
            Browse Catalogue
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-[#cdcdc5] bg-[#efefea] px-4 py-3 text-sm text-[#242824]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#e2e2dc] bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#8b908b]" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cdcdc5] bg-white px-6 py-16 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-[#cdcdc5]" />
            <h2 className="mt-3 text-base font-medium text-[#242824]">
              No reviews written yet
            </h2>
            <p className="mt-1 text-sm text-[#6c726c]">
              Open any book in the Book Catalogue to leave a rating, review, note, or highlight.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-[#e2e2dc] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#242824]">
                      {review.book?.title || 'Catalogue Book'}
                    </h2>
                    <p className="text-xs text-[#6c726c]">
                      {review.book?.author}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(review)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                        review.isPublic
                          ? 'border-[#c5d0c3] bg-[#e9eee8] text-[#495a47]'
                          : 'border-[#e2e2dc] bg-[#f7f7f4] text-[#6c726c]'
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
                      className="rounded-lg p-1.5 text-[#8b908b] hover:bg-[#efefea] hover:text-[#242824]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#4a504a]">
                  {review.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </main>
    </AppShell>
  );
}
