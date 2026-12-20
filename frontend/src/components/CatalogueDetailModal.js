'use client';

import { BookOpen, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { BOOK_STATUS_OPTIONS, STATUS_MAP } from '@/lib/constants';

export default function CatalogueDetailModal({
  book,
  busy,
  onClose,
  onAdd,
  onStatusChange,
  onRemove,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!book) return null;

  const record = book.readingRecord;
  const statusInfo = record ? STATUS_MAP[record.status] : null;
  const showCover = Boolean(book.coverImage) && !imgFailed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalogue-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-stone-100 px-6 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            {book.category}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book details"
            className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-6 p-6 sm:flex-row">
          <div className="mx-auto h-52 w-36 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100 sm:mx-0">
            {showCover ? (
              <img
                src={book.coverImage}
                alt={`Cover of ${book.title}`}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-stone-400">
                <BookOpen className="h-10 w-10" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <h2
                id="catalogue-detail-title"
                className="text-xl font-semibold tracking-tight text-stone-900"
              >
                {book.title}
              </h2>
              <p className="mt-1 text-sm text-stone-600">by {book.author}</p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-stone-500">
              {book.publishedYear && (
                <span>Published: <strong className="text-stone-700">{book.publishedYear}</strong></span>
              )}
              {book.isbn && (
                <span>ISBN: <strong className="text-stone-700">{book.isbn}</strong></span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-stone-700">
              {book.description || 'No description available for this title.'}
            </p>

            <div className="border-t border-stone-100 pt-4">
              {record ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusInfo?.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusInfo?.dotClass}`} />
                    {statusInfo?.label === 'Reading' ? 'Currently Reading' : statusInfo?.label}
                  </span>

                  <select
                    aria-label="Update reading status"
                    value={record.status}
                    disabled={busy}
                    onChange={(e) => onStatusChange(record.id, e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 outline-none focus:border-stone-900"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {BOOK_STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={busy}
                      onClick={() => onAdd(book._id, opt.value)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition disabled:opacity-60 ${
                        opt.value === 'want-to-read'
                          ? 'bg-stone-900 text-stone-50 hover:bg-stone-800'
                          : 'border border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                      {opt.value === 'reading' ? 'Currently Reading' : opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
