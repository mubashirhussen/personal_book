'use client';

import { BookMarked, BookOpen, CheckCircle2, Library } from 'lucide-react';

export default function StatsCards({ stats, loading }) {
  const items = [
    {
      label: 'Total Books',
      value: stats?.total ?? 0,
      icon: Library,
      iconBg: 'bg-[#efefea] text-[#242824]',
    },
    {
      label: 'Want to Read',
      value: stats?.counts?.wantToRead ?? 0,
      icon: BookMarked,
      iconBg: 'bg-[#efefea] text-[#4a504a]',
    },
    {
      label: 'Reading',
      value: stats?.counts?.reading ?? 0,
      icon: BookOpen,
      iconBg: 'bg-[#e9eee8] text-[#5b6d59]',
    },
    {
      label: 'Completed',
      value: stats?.counts?.completed ?? 0,
      icon: CheckCircle2,
      iconBg: 'bg-[#242824] text-[#f7f7f4]',
    },
  ];

  return (
    <section
      aria-label="Reading statistics"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
    >
      {items.map(({ label, value, icon: Icon, iconBg }) => (
        <div
          key={label}
          className="rounded-xl border border-[#e2e2dc] bg-white p-4 transition hover:border-[#cdcdc5] sm:p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#6c726c]">{label}</p>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconBg}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-[#242824] sm:text-3xl">
            {loading ? '—' : value}
          </p>
        </div>
      ))}
    </section>
  );
}
