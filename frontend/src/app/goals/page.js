'use client';

import {
  Clock,
  Flame,
  Loader2,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { goalsApi, progressApi, sessionsApi } from '@/lib/api';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getLocalToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function GoalsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [progress, setProgress] = useState(null);
  const [goals, setGoals] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [annualTarget, setAnnualTarget] = useState('24');
  const [monthlyTarget, setMonthlyTarget] = useState('2');
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDate, setSessionDate] = useState(getLocalToday());
  const [sessionMinutes, setSessionMinutes] = useState('30');
  const [sessionPages, setSessionPages] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');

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
      const [progRes, goalsRes, sessRes] = await Promise.all([
        progressApi.get({ year: currentYear, month: currentMonth }),
        goalsApi.list(),
        sessionsApi.list(),
      ]);
      const p = progRes?.data || null;
      setProgress(p);
      setGoals(goalsRes?.data?.goals || []);
      setSessions(sessRes?.data?.sessions || []);
      if (p?.annualGoal?.target) setAnnualTarget(String(p.annualGoal.target));
      if (p?.monthlyGoal?.target) setMonthlyTarget(String(p.monthlyGoal.target));
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not load reading progress.');
    } finally {
      setLoading(false);
    }
  }, [user, currentYear, currentMonth, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function saveAnnualGoal(e) {
    e.preventDefault();
    setError('');
    try {
      await goalsApi.save({
        period: 'annual',
        year: currentYear,
        target: Number(annualTarget),
      });
      flashSuccess('Annual reading goal saved.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not save annual goal.');
    }
  }

  async function saveMonthlyGoal(e) {
    e.preventDefault();
    setError('');
    try {
      await goalsApi.save({
        period: 'monthly',
        year: currentYear,
        month: currentMonth,
        target: Number(monthlyTarget),
      });
      flashSuccess('Monthly reading goal saved.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not save monthly goal.');
    }
  }

  async function handleLogSession(e) {
    e.preventDefault();
    setError('');
    try {
      await sessionsApi.create({
        bookTitle: sessionTitle.trim(),
        date: sessionDate,
        durationMinutes: Number(sessionMinutes),
        pagesRead: sessionPages ? Number(sessionPages) : 0,
        notes: sessionNotes.trim(),
      });
      setSessionTitle('');
      setSessionPages('');
      setSessionNotes('');
      flashSuccess('Reading session logged.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not log reading session.');
    }
  }

  async function handleDeleteSession(id) {
    if (!window.confirm('Delete this reading session?')) return;
    try {
      await sessionsApi.remove(id);
      flashSuccess('Reading session deleted.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not delete session.');
    }
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-stone-500" />
      </main>
    );
  }

  const maxMinutes = Math.max(
    1,
    ...(progress?.monthlyBreakdown || []).map((m) => m.minutes)
  );

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Reading Goals &amp; Progress
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Set targets, log reading sessions, and track your real reading streaks.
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
            {/* Streak & Reading Time Overview */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Current Streak</span>
                  <Flame className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {progress?.streaks?.currentStreak ?? 0} days
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Longest Streak</span>
                  <Target className="h-4 w-4 text-sky-500" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {progress?.streaks?.longestStreak ?? 0} days
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Total Reading Time</span>
                  <Clock className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {progress?.sessionsSummary?.totalMinutes ?? 0} min
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Pages Read</span>
                  <span className="text-xs font-medium text-stone-400">All time</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-stone-900">
                  {progress?.sessionsSummary?.totalPages ?? 0}
                </p>
              </div>
            </section>

            {/* Goals Cards */}
            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="text-base font-semibold text-stone-900">
                  {currentYear} Annual Goal
                </h2>
                {progress?.annualGoal ? (
                  <div className="mt-3 space-y-2">
                    <div className="flex justify-between text-sm text-stone-600">
                      <span>
                        {progress.annualGoal.completed} / {progress.annualGoal.target} books
                      </span>
                      <span className="font-medium text-stone-900">
                        {progress.annualGoal.percentage}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-stone-900 transition-all"
                        style={{ width: `${progress.annualGoal.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-stone-500">
                      {progress.annualGoal.remaining} books remaining
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-stone-500">
                    No annual goal set yet. Completed in {currentYear}:{' '}
                    {progress?.counts?.annualCompleted ?? 0}
                  </p>
                )}

                <form onSubmit={saveAnnualGoal} className="mt-4 flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    required
                    value={annualTarget}
                    onChange={(e) => setAnnualTarget(e.target.value)}
                    className="w-28 rounded-xl border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-stone-900"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-stone-900 px-4 py-1.5 text-xs font-medium text-stone-50 hover:bg-stone-800"
                  >
                    Save goal
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="text-base font-semibold text-stone-900">
                  {MONTH_NAMES[currentMonth - 1]} {currentYear} Monthly Goal
                </h2>
                {progress?.monthlyGoal ? (
                  <div className="mt-3 space-y-2">
                    <div className="flex justify-between text-sm text-stone-600">
                      <span>
                        {progress.monthlyGoal.completed} / {progress.monthlyGoal.target} books
                      </span>
                      <span className="font-medium text-stone-900">
                        {progress.monthlyGoal.percentage}%
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${progress.monthlyGoal.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-stone-500">
                      {progress.monthlyGoal.remaining} books remaining
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-stone-500">
                    No monthly goal set yet. Completed this month:{' '}
                    {progress?.counts?.monthlyCompleted ?? 0}
                  </p>
                )}

                <form onSubmit={saveMonthlyGoal} className="mt-4 flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    required
                    value={monthlyTarget}
                    onChange={(e) => setMonthlyTarget(e.target.value)}
                    className="w-28 rounded-xl border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-stone-900"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-stone-900 px-4 py-1.5 text-xs font-medium text-stone-50 hover:bg-stone-800"
                  >
                    Save goal
                  </button>
                </form>
              </div>
            </section>

            {/* Monthly Reading Activity Chart */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5">
              <h2 className="text-base font-semibold text-stone-900">
                {currentYear} Monthly Activity (Minutes Logged)
              </h2>
              <div className="mt-5 grid grid-cols-12 items-end gap-2">
                {(progress?.monthlyBreakdown || []).map((entry) => {
                  const heightPct =
                    entry.minutes > 0 ? Math.max(8, (entry.minutes / maxMinutes) * 100) : 2;
                  return (
                    <div key={entry.month} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-28 w-full items-end justify-center rounded-md bg-stone-50 p-1">
                        <div
                          title={`${entry.minutes} min, ${entry.completed} completed`}
                          className={`w-full rounded-sm transition-all ${
                            entry.minutes > 0 ? 'bg-stone-800' : 'bg-stone-200'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-stone-500">
                        {MONTH_NAMES[entry.month - 1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Log Reading Session + History */}
            <section className="grid gap-4 lg:grid-cols-5">
              <form
                onSubmit={handleLogSession}
                className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-2"
              >
                <h2 className="text-base font-semibold text-stone-900">
                  Log Reading Session
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Book title"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    required
                    placeholder="Minutes"
                    value={sessionMinutes}
                    onChange={(e) => setSessionMinutes(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                </div>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  placeholder="Pages read (optional)"
                  value={sessionPages}
                  onChange={(e) => setSessionPages(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="Notes (optional)"
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 hover:bg-stone-800"
                >
                  <Plus className="h-4 w-4" />
                  Log session
                </button>
              </form>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-3">
                <h2 className="text-base font-semibold text-stone-900">
                  Recent Sessions ({sessions.length})
                </h2>
                {sessions.length === 0 ? (
                  <p className="mt-4 text-sm text-stone-500">
                    No reading sessions logged yet. Log one to start your streak!
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-stone-100">
                    {sessions.map((session) => (
                      <div
                        key={session._id}
                        className="flex items-start justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-stone-900">
                            {session.bookTitle}
                          </p>
                          <p className="text-xs text-stone-500">
                            {session.date} · {session.durationMinutes} min
                            {session.pagesRead > 0 ? ` · ${session.pagesRead} pages` : ''}
                          </p>
                          {session.notes && (
                            <p className="mt-1 text-xs text-stone-600">{session.notes}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session._id)}
                          aria-label="Delete session"
                          className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {goals.length > 0 && (
              <section className="rounded-2xl border border-stone-200 bg-white p-5">
                <h2 className="text-base font-semibold text-stone-900">
                  Goal History
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {goals.map((g) => (
                    <span
                      key={g._id}
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-700"
                    >
                      {g.period === 'annual'
                        ? `${g.year} Annual`
                        : `${MONTH_NAMES[(g.month || 1) - 1]} ${g.year}`}
                      : <strong>{g.target} books</strong>
                    </span>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
