'use client';

import { BookOpen, Loader2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { BOOK_STATUS_OPTIONS, STATUS_MAP } from '@/lib/constants';

export default function CatalogueBookCard({
  book,
  onSelect,
  onAdd,
  onStatusChange,
  onRemove,
  busy,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const record = book.readingRecord;
  const statusInfo = record ? STATUS_MAP[record.status] : null;
  const showCover = Boolean(book.coverImage) && !imgFailed;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:border-stone-300">
      <button
        type="button"
        onClick={() => onSelect(book)}
        className="flex items-start gap-4 p-4 text-left"
      >
        <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
          {showCover ? (
            <img
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-stone-400">
              <BookOpen className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-[11px] font-medium uppercase tracking-wide text-stone-500">
            {book.category}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-stone-900">
            {book.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-stone-600">
            {book.author}
          </p>
          {book.publishedYear && (
            <p className="mt-1 text-[11px] text-stone-400">
              {book.publishedYear}
            </p>
          )}
        </div>
      </button>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/50 px-4 py-3">
        {record ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusInfo?.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusInfo?.dotClass}`} />
                {statusInfo?.label === 'Reading' ? 'Currently Reading' : statusInfo?.label}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <select
                aria-label={`Change reading status for ${book.title}`}
                value={record.status}
                disabled={busy}
                onChange={(e) => onStatusChange(record.id, e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs font-medium text-stone-700 outline-none focus:border-stone-900 disabled:opacity-60"
              >
                {BOOK_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value === 'reading' ? 'Currently Reading' : opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => onRemove(record.id, book.title)}
                aria-label={`Remove ${book.title} from reading list`}
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAdd(book._id, 'want-to-read')}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-50 transition hover:bg-stone-800 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Add to Reading List
          </button>
        )}
      </div>
    </article>
  );
}
