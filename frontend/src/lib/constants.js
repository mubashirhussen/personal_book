export const BOOK_STATUS_OPTIONS = [
  {
    value: 'want-to-read',
    label: 'Want to Read',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  {
    value: 'reading',
    label: 'Reading',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  {
    value: 'completed',
    label: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
];

export const STATUS_MAP = Object.fromEntries(
  BOOK_STATUS_OPTIONS.map((item) => [item.value, item])
);
