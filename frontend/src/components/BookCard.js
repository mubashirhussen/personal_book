'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { BOOK_STATUS_OPTIONS, STATUS_MAP } from '@/lib/constants';

export default function BookCard({
  book,
  onStatusChange,
  onEdit,
  onDelete,
  onTagClick,
  updating,
}) {
  const statusInfo = STATUS_MAP[book.status] || BOOK_STATUS_OPTIONS[0];

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#e2e2dc] bg-white p-5 transition hover:border-[#cdcdc5]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold tracking-tight text-[#242824]">
              {book.title}
            </h3>
            <p className="mt-0.5 truncate text-sm text-[#6c726c]">
              {book.author}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(book)}
              aria-label={`Edit ${book.title}`}
              className="rounded-lg p-1.5 text-[#8b908b] transition hover:bg-[#efefea] hover:text-[#242824]"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(book)}
              aria-label={`Delete ${book.title}`}
              className="rounded-lg p-1.5 text-[#8b908b] transition hover:bg-[#efefea] hover:text-[#242824]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {Array.isArray(book.tags) && book.tags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {book.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick(tag)}
                className="rounded-md border border-[#e2e2dc] bg-[#f7f7f4] px-2 py-0.5 text-xs text-[#4a504a] transition hover:border-[#71866f] hover:text-[#242824]"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#efefea] pt-3.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusInfo.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dotClass}`} />
          {statusInfo.label}
        </span>

        <select
          aria-label={`Change reading status for ${book.title}`}
          value={book.status}
          disabled={updating}
          onChange={(e) => onStatusChange(book._id, e.target.value)}
          className="rounded-lg border border-[#e2e2dc] bg-[#f7f7f4] px-2.5 py-1 text-xs font-medium text-[#242824] outline-none transition hover:border-[#cdcdc5] focus:border-[#71866f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {BOOK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
