'use client';

import { BookMarked, BookOpen, CheckCircle2, Library } from 'lucide-react';

export default function StatsCards({ stats, loading }) {
  const items = [
    {
      label: 'Total Books',
      value: stats?.total ?? 0,
      icon: Library,
      accent: 'text-stone-900 bg-stone-100',
    },
    {
      label: 'Want to Read',
      value: stats?.counts?.wantToRead ?? 0,
      icon: BookMarked,
      accent: 'text-amber-800 bg-amber-50',
    },
    {
      label: 'Reading',
      value: stats?.counts?.reading ?? 0,
      icon: BookOpen,
      accent: 'text-sky-800 bg-sky-50',
    },
    {
      label: 'Completed',
      value: stats?.counts?.completed ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-800 bg-emerald-50',
    },
  ];

  return (
    <section
      aria-label="Reading statistics"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
    >
      {items.map(({ label, value, icon: Icon, accent }) => (
        <div
          key={label}
          className="rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-stone-300 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">{label}</p>
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${accent}`}>
              <Icon className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
            {loading ? '—' : value}
          </p>
        </div>
      ))}
    </section>
  );
}
