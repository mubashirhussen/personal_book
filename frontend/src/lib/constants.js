// Strict 3-color palette status indicators (Warm White, Charcoal, Muted Sage shades only)
export const BOOK_STATUS_OPTIONS = [
  {
    value: 'want-to-read',
    label: 'Want to Read',
    badgeClass: 'bg-[#efefea] text-[#4a504a] border-[#d6d6cf]',
    dotClass: 'bg-[#8b908b]',
  },
  {
    value: 'reading',
    label: 'Reading',
    badgeClass: 'bg-[#e9eee8] text-[#495a47] border-[#c5d0c3]',
    dotClass: 'bg-[#71866f]',
  },
  {
    value: 'completed',
    label: 'Completed',
    badgeClass: 'bg-[#242824] text-[#f7f7f4] border-[#242824]',
    dotClass: 'bg-[#9ab098]',
  },
];

export const STATUS_MAP = Object.fromEntries(
  BOOK_STATUS_OPTIONS.map((item) => [item.value, item])
);
