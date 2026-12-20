'use client';

import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { calendarApi } from '@/lib/api';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const LEVEL_COLORS = [
  'bg-stone-100',
  'bg-emerald-200',
  'bg-emerald-400',
  'bg-emerald-600',
  'bg-emerald-800',
];

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function CalendarPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  );

  const [calendarData, setCalendarData] = useState(null);
  const [dayDetails, setDayDetails] = useState(null);
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [authLoading, user, router]);

  const loadOverview = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const [calRes, statsRes, actRes] = await Promise.all([
        calendarApi.month(year, month),
        calendarApi.statistics(year),
        calendarApi.activity(),
      ]);
      setCalendarData(calRes?.data || null);
      setStats(statsRes?.data || null);
      setTimeline(actRes?.data?.items || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not load reading calendar.');
    } finally {
      setLoading(false);
    }
  }, [user, year, month, router]);

  const loadDay = useCallback(async () => {
    if (!user || !selectedDate) return;
    try {
      const res = await calendarApi.day(selectedDate);
      setDayDetails(res?.data || null);
    } catch {
      setDayDetails(null);
    }
  }, [user, selectedDate]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    loadDay();
  }, [loadDay]);

  function prevMonth() {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-stone-500" />
      </main>
    );
  }

  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const dayMap = new Map(
    (calendarData?.monthDays || []).map((d) => [d.date, d])
  );

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Reading Calendar &amp; Activity Timeline
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Explore your actual daily reading activity, heatmap, and chronological timeline.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Stats Row */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-stone-500">Reading Days</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              {stats?.totalReadingDays ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-stone-500">Total Hours</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              {stats?.totalReadingHours ?? 0}h
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-stone-500">Pages Read</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              {stats?.totalPages ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <p className="text-xs text-stone-500">Avg Daily Minutes</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              {stats?.averageDailyMinutes ?? 0} min
            </p>
          </div>
        </section>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-stone-400" />
          </div>
        ) : (
          <section className="grid gap-4 lg:grid-cols-3">
            {/* Monthly Calendar Grid */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
                  <CalendarIcon className="h-4 w-4" />
                  {MONTH_NAMES[month - 1]} {year}
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={prevMonth}
                    aria-label="Previous month"
                    className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    aria-label="Next month"
                    className="rounded-lg border border-stone-200 p-1.5 hover:bg-stone-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-stone-500">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1.5">
                {Array.from({ length: firstWeekday }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-14 rounded-lg" />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
                  const dateStr = `${year}-${pad(month)}-${pad(dayNum)}`;
                  const info = dayMap.get(dateStr);
                  const level = info?.level || 0;
                  const isSelected = selectedDate === dateStr;
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className={`flex h-14 flex-col items-center justify-between rounded-xl border p-1.5 text-xs transition ${
                        isSelected
                          ? 'border-stone-900 ring-2 ring-stone-900/15'
                          : 'border-stone-200 hover:border-stone-300'
                      } ${LEVEL_COLORS[level]} ${level >= 3 ? 'text-white' : 'text-stone-800'}`}
                    >
                      <span className="font-medium">{dayNum}</span>
                      {info && info.minutes > 0 && (
                        <span className="text-[10px]">{info.minutes}m</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-stone-500">
                <span>Less</span>
                {LEVEL_COLORS.map((c, idx) => (
                  <span key={idx} className={`h-3 w-3 rounded-sm ${c}`} />
                ))}
                <span>More</span>
              </div>
            </div>

            {/* Selected Day Details */}
            <aside className="rounded-2xl border border-stone-200 bg-white p-5">
              <h2 className="text-base font-semibold text-stone-900">
                {selectedDate}
              </h2>
              {!dayDetails ||
              (dayDetails.sessions.length === 0 &&
                dayDetails.completedBooks.length === 0) ? (
                <p className="mt-3 text-sm text-stone-500">
                  No reading activity recorded on this date.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-2 text-xs text-stone-600">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {dayDetails.summary.totalMinutes} min ·{' '}
                      {dayDetails.summary.totalPages} pages
                    </span>
                  </div>

                  {dayDetails.sessions.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Sessions
                      </h3>
                      {dayDetails.sessions.map((s) => (
                        <div
                          key={s._id}
                          className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                        >
                          <p className="font-medium text-stone-900">{s.bookTitle}</p>
                          <p className="text-stone-600">
                            {s.durationMinutes} min
                            {s.pagesRead > 0 ? ` · ${s.pagesRead} pages` : ''}
                          </p>
                          {s.notes && (
                            <p className="mt-1 text-stone-500">{s.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {dayDetails.completedBooks.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                        Completed Books
                      </h3>
                      {dayDetails.completedBooks.map((b, i) => (
                        <p key={i} className="text-xs font-medium text-emerald-800">
                          ✓ {b.title}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </aside>
          </section>
        )}

        {/* Activity Timeline */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-semibold text-stone-900">
            Activity Timeline
          </h2>
          {timeline.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">
              No recorded reading events yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-stone-100">
              {timeline.slice(0, 20).map((event) => (
                <div
                  key={event.id}
                  className="flex items-start justify-between gap-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-stone-900">{event.title}</p>
                    {event.detail && (
                      <p className="text-xs text-stone-500">{event.detail}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-stone-400">
                    {event.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
