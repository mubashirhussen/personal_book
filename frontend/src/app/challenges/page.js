'use client';

import { Award, CheckCircle2, Loader2, Lock, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { achievementsApi, challengesApi } from '@/lib/api';

export default function ChallengesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [challenges, setChallenges] = useState([]);
  const [achievements, setAchievements] = useState([]);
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

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [chRes, achRes] = await Promise.all([
        challengesApi.list(),
        achievementsApi.list(),
      ]);
      setChallenges(chRes?.data?.items || []);
      setAchievements(achRes?.data?.items || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not load challenges and achievements.');
    } finally {
      setLoading(false);
    }
  }, [user, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleJoin(id) {
    try {
      await challengesApi.join(id);
      flashSuccess('Joined reading challenge!');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not join challenge.');
    }
  }

  async function handleLeave(id) {
    if (!window.confirm('Leave this reading challenge?')) return;
    try {
      await challengesApi.leave(id);
      flashSuccess('Left reading challenge.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not leave challenge.');
    }
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-stone-500" />
      </main>
    );
  }

  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Reading Challenges &amp; Achievements
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Progress and badges are awarded strictly from your verified completed books and reading sessions.
          </p>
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
                <Trophy className="h-4 w-4 text-amber-600" />
                <h2 className="text-lg font-semibold text-stone-900">
                  Reading Challenges
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {challenges.map((ch) => (
                  <article
                    key={ch.id}
                    className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-stone-900">
                          {ch.title}
                        </h3>
                        {ch.completed && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-stone-600">{ch.description}</p>

                      <div className="mt-4 space-y-1.5">
                        <div className="flex justify-between text-xs text-stone-600">
                          <span>
                            {ch.progress} / {ch.target}
                          </span>
                          <span className="font-medium text-stone-900">
                            {ch.percentage}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                          <div
                            className={`h-full rounded-full transition-all ${
                              ch.completed ? 'bg-emerald-600' : 'bg-stone-900'
                            }`}
                            style={{ width: `${ch.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end border-t border-stone-100 pt-3">
                      {ch.joined ? (
                        <button
                          type="button"
                          onClick={() => handleLeave(ch.id)}
                          className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                        >
                          Leave Challenge
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleJoin(ch.id)}
                          className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-stone-50 hover:bg-stone-800"
                        >
                          Join Challenge
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-sky-600" />
                  <h2 className="text-lg font-semibold text-stone-900">
                    Achievement Badges
                  </h2>
                </div>
                <span className="text-xs font-medium text-stone-500">
                  {earnedCount} / {achievements.length} earned
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {achievements.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-2xl border p-4 ${
                      badge.earned
                        ? 'border-amber-200 bg-amber-50/40'
                        : 'border-stone-200 bg-white opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          badge.earned
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-100 text-stone-400'
                        }`}
                      >
                        {badge.earned ? (
                          <Award className="h-5 w-5" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          badge.earned
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {badge.earned ? 'Earned' : 'Locked'}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-stone-900">
                      {badge.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-stone-600">
                      {badge.description}
                    </p>
                    {badge.earned && badge.earnedAt && (
                      <p className="mt-2 text-[10px] text-stone-500">
                        Earned {new Date(badge.earnedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
