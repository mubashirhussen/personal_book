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
import AppShell from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { calendarApi } from '@/lib/api';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const LEVEL_COLORS = [
  'bg-[#efefea]',
  'bg-[#c5d0c3]',
  'bg-[#8ea38b]',
  'bg-[#71866f]',
  'bg-[#495a47]',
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
        <Loader2 className="h-6 w-6 animate-spin text-[#6c726c]" />
      </main>
    );
  }

  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const dayMap = new Map(
    (calendarData?.monthDays || []).map((d) => [d.date, d])
  );

  return (
    <AppShell>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#242824]">
            Reading Calendar &amp; Activity Timeline
          </h1>
          <p className="mt-1 text-sm text-[#6c726c]">
            Explore your actual daily reading activity, heatmap, and chronological timeline.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-[#cdcdc5] bg-[#efefea] px-4 py-3 text-sm text-[#242824]">
            {error}
          </div>
        )}

        {/* Stats Row */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#e2e2dc] bg-white p-4">
            <p className="text-xs text-[#6c726c]">Reading Days</p>
            <p className="mt-2 text-2xl font-semibold text-[#242824]">
              {stats?.totalReadingDays ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e2e2dc] bg-white p-4">
            <p className="text-xs text-[#6c726c]">Total Hours</p>
            <p className="mt-2 text-2xl font-semibold text-[#242824]">
              {stats?.totalReadingHours ?? 0}h
            </p>
          </div>
          <div className="rounded-2xl border border-[#e2e2dc] bg-white p-4">
            <p className="text-xs text-[#6c726c]">Pages Read</p>
            <p className="mt-2 text-2xl font-semibold text-[#242824]">
              {stats?.totalPages ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e2e2dc] bg-white p-4">
            <p className="text-xs text-[#6c726c]">Avg Daily Minutes</p>
            <p className="mt-2 text-2xl font-semibold text-[#242824]">
              {stats?.averageDailyMinutes ?? 0} min
            </p>
          </div>
        </section>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#e2e2dc] bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#8b908b]" />
          </div>
        ) : (
          <section className="grid gap-4 lg:grid-cols-3">
            {/* Monthly Calendar Grid */}
            <div className="rounded-2xl border border-[#e2e2dc] bg-white p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-[#242824]">
                  <CalendarIcon className="h-4 w-4" />
                  {MONTH_NAMES[month - 1]} {year}
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={prevMonth}
                    aria-label="Previous month"
                    className="rounded-lg border border-[#e2e2dc] p-1.5 hover:bg-[#f7f7f4]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    aria-label="Next month"
                    className="rounded-lg border border-[#e2e2dc] p-1.5 hover:bg-[#f7f7f4]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#6c726c]">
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
                          ? 'border-[#242824] ring-2 ring-[#242824]/15'
                          : 'border-[#e2e2dc] hover:border-[#cdcdc5]'
                      } ${LEVEL_COLORS[level]} ${level >= 3 ? 'text-white' : 'text-[#323732]'}`}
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
              <div className="mt-4 flex items-center justify-end gap-1.5 text-[11px] text-[#6c726c]">
                <span>Less</span>
                {LEVEL_COLORS.map((c, idx) => (
                  <span key={idx} className={`h-3 w-3 rounded-sm ${c}`} />
                ))}
                <span>More</span>
              </div>
            </div>

            {/* Selected Day Details */}
            <aside className="rounded-2xl border border-[#e2e2dc] bg-white p-5">
              <h2 className="text-base font-semibold text-[#242824]">
                {selectedDate}
              </h2>
              {!dayDetails ||
              (dayDetails.sessions.length === 0 &&
                dayDetails.completedBooks.length === 0) ? (
                <p className="mt-3 text-sm text-[#6c726c]">
                  No reading activity recorded on this date.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center gap-2 text-xs text-[#6c726c]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {dayDetails.summary.totalMinutes} min ·{' '}
                      {dayDetails.summary.totalPages} pages
                    </span>
                  </div>

                  {dayDetails.sessions.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6c726c]">
                        Sessions
                      </h3>
                      {dayDetails.sessions.map((s) => (
                        <div
                          key={s._id}
                          className="rounded-xl border border-[#efefea] bg-[#f7f7f4] p-3 text-xs"
                        >
                          <p className="font-medium text-[#242824]">{s.bookTitle}</p>
                          <p className="text-[#6c726c]">
                            {s.durationMinutes} min
                            {s.pagesRead > 0 ? ` · ${s.pagesRead} pages` : ''}
                          </p>
                          {s.notes && (
                            <p className="mt-1 text-[#6c726c]">{s.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {dayDetails.completedBooks.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6c726c]">
                        Completed Books
                      </h3>
                      {dayDetails.completedBooks.map((b, i) => (
                        <p key={i} className="text-xs font-medium text-[#495a47]">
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
        <section className="rounded-2xl border border-[#e2e2dc] bg-white p-5">
          <h2 className="text-base font-semibold text-[#242824]">
            Activity Timeline
          </h2>
          {timeline.length === 0 ? (
            <p className="mt-3 text-sm text-[#6c726c]">
              No recorded reading events yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#efefea]">
              {timeline.slice(0, 20).map((event) => (
                <div
                  key={event.id}
                  className="flex items-start justify-between gap-3 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#242824]">{event.title}</p>
                    {event.detail && (
                      <p className="text-xs text-[#6c726c]">{event.detail}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-[#8b908b]">
                    {event.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
}
