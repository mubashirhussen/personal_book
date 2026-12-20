'use client';

import { Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BOOK_STATUS_OPTIONS } from '@/lib/constants';

export default function BookFormModal({
  isOpen,
  mode = 'create',
  initialBook = null,
  onClose,
  onSubmit,
}) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState('want-to-read');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setFieldErrors([]);
    if (mode === 'edit' && initialBook) {
      setTitle(initialBook.title || '');
      setAuthor(initialBook.author || '');
      setTagsInput(Array.isArray(initialBook.tags) ? initialBook.tags.join(', ') : '');
      setStatus(initialBook.status || 'want-to-read');
    } else {
      setTitle('');
      setAuthor('');
      setTagsInput('');
      setStatus('want-to-read');
    }
  }, [isOpen, mode, initialBook]);

  if (!isOpen) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    try {
      await onSubmit({
        title: title.trim(),
        author: author.trim(),
        tags,
        status,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save book. Please try again.');
      setFieldErrors(err.errors || []);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2
            id="book-modal-title"
            className="text-lg font-semibold tracking-tight text-stone-900"
          >
            {mode === 'edit' ? 'Edit book' : 'Add a new book'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p>{error}</p>
            {fieldErrors.length > 0 && (
              <ul className="mt-1.5 list-inside list-disc space-y-0.5 text-xs">
                {fieldErrors.map((item, idx) => (
                  <li key={`${item.field}-${idx}`}>{item.message}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="book-title"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Title
            </label>
            <input
              id="book-title"
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Dune"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="book-author"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Author
            </label>
            <input
              id="book-author"
              type="text"
              required
              maxLength={100}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g., Frank Herbert"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="book-status"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Reading status
            </label>
            <select
              id="book-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
            >
              {BOOK_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="book-tags"
              className="mb-1.5 block text-sm font-medium text-stone-700"
            >
              Tags <span className="font-normal text-stone-400">(comma-separated)</span>
            </label>
            <input
              id="book-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g., sci-fi, classic, favorite"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'edit' ? 'Save changes' : 'Add book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
