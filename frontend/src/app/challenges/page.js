'use client';

import { Award, CheckCircle2, Loader2, Lock, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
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
        <Loader2 className="h-6 w-6 animate-spin text-[#6c726c]" />
      </main>
    );
  }

  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <AppShell>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#242824]">
            Reading Challenges &amp; Achievements
          </h1>
          <p className="mt-1 text-sm text-[#6c726c]">
            Progress and badges are awarded strictly from your verified completed books and reading sessions.
          </p>
        </div>

        {success && (
          <div className="rounded-xl border border-[#c5d0c3] bg-[#e9eee8] px-4 py-3 text-sm text-[#495a47]">
            {success}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-[#cdcdc5] bg-[#efefea] px-4 py-3 text-sm text-[#242824]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#e2e2dc] bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#8b908b]" />
          </div>
        ) : (
          <>
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#71866f]" />
                <h2 className="text-lg font-semibold text-[#242824]">
                  Reading Challenges
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {challenges.map((ch) => (
                  <article
                    key={ch.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#e2e2dc] bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-[#242824]">
                          {ch.title}
                        </h3>
                        {ch.completed && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e9eee8] px-2.5 py-0.5 text-[11px] font-medium text-[#495a47]">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#6c726c]">{ch.description}</p>

                      <div className="mt-4 space-y-1.5">
                        <div className="flex justify-between text-xs text-[#6c726c]">
                          <span>
                            {ch.progress} / {ch.target}
                          </span>
                          <span className="font-medium text-[#242824]">
                            {ch.percentage}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#efefea]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              ch.completed ? 'bg-[#71866f]' : 'bg-[#242824]'
                            }`}
                            style={{ width: `${ch.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end border-t border-[#efefea] pt-3">
                      {ch.joined ? (
                        <button
                          type="button"
                          onClick={() => handleLeave(ch.id)}
                          className="rounded-lg border border-[#e2e2dc] px-3 py-1.5 text-xs font-medium text-[#6c726c] hover:bg-[#f7f7f4]"
                        >
                          Leave Challenge
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleJoin(ch.id)}
                          className="rounded-lg bg-[#71866f] px-3.5 py-1.5 text-xs font-medium text-[#f7f7f4] hover:bg-[#5b6d59]"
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
                  <Award className="h-4 w-4 text-[#71866f]" />
                  <h2 className="text-lg font-semibold text-[#242824]">
                    Achievement Badges
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#6c726c]">
                  {earnedCount} / {achievements.length} earned
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {achievements.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-2xl border p-4 ${
                      badge.earned
                        ? 'border-[#c5d0c3] bg-[#e9eee8]/50'
                        : 'border-[#e2e2dc] bg-white opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          badge.earned
                            ? 'bg-[#e9eee8] text-[#495a47]'
                            : 'bg-[#efefea] text-[#8b908b]'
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
                            ? 'bg-[#e9eee8] text-[#495a47]'
                            : 'bg-[#efefea] text-[#6c726c]'
                        }`}
                      >
                        {badge.earned ? 'Earned' : 'Locked'}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[#242824]">
                      {badge.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6c726c]">
                      {badge.description}
                    </p>
                    {badge.earned && badge.earnedAt && (
                      <p className="mt-2 text-[10px] text-[#6c726c]">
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
    </AppShell>
  );
}
