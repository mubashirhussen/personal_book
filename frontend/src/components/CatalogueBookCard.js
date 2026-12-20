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
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#e2e2dc] bg-white transition hover:border-[#cdcdc5]">
      <button
        type="button"
        onClick={() => onSelect(book)}
        className="flex flex-1 flex-col text-left"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden border-b border-[#efefea] bg-[#efefea]">
          {showCover ? (
            <img
              src={book.coverImage}
              alt={`Cover of ${book.title}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[#8b908b]">
              <BookOpen className="h-7 w-7" />
              <span className="line-clamp-2 text-[11px] font-medium text-[#6c726c]">
                {book.title}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <p className="line-clamp-1 text-[10px] font-medium uppercase tracking-[0.1em] text-[#8b908b]">
            {book.category}
          </p>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#242824]">
            {book.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-[#6c726c]">
            {book.author}
          </p>
        </div>
      </button>

      <div className="mt-auto border-t border-[#efefea] bg-[#f7f7f4]/60 p-3">
        {record ? (
          <div className="flex items-center gap-1.5">
            <select
              aria-label={`Change reading status for ${book.title}`}
              value={record.status}
              disabled={busy}
              onChange={(e) => onStatusChange(record.id, e.target.value)}
              className={`min-w-0 flex-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium outline-none disabled:opacity-60 ${statusInfo?.badgeClass}`}
            >
              {BOOK_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-white text-[#242824]">
                  {opt.value === 'reading' ? 'Reading' : opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy}
              onClick={() => onRemove(record.id, book.title)}
              aria-label={`Remove ${book.title} from reading list`}
              className="rounded-lg p-1.5 text-[#8b908b] transition hover:bg-[#efefea] hover:text-[#242824] disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAdd(book._id, 'want-to-read')}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#71866f] px-3 py-1.5 text-xs font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59] disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Add to Library
          </button>
        )}
      </div>
    </article>
  );
}
