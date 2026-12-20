'use client';

import {
  BookOpen,
  Globe,
  Loader2,
  Lock,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { highlightsApi, notesApi, ratingsApi, reviewsApi } from '@/lib/api';
import { BOOK_STATUS_OPTIONS, STATUS_MAP } from '@/lib/constants';

const TABS = [
  { key: 'details', label: 'Details' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'notes', label: 'Notes' },
  { key: 'highlights', label: 'Highlights' },
];

export default function CatalogueDetailModal({
  book,
  busy,
  onClose,
  onAdd,
  onStatusChange,
  onRemove,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  const [ratingInfo, setRatingInfo] = useState({ averageRating: 0, ratingCount: 0, myRating: null });
  const [reviews, setReviews] = useState([]);
  const [notes, setNotes] = useState([]);
  const [highlights, setHighlights] = useState([]);

  const [reviewText, setReviewText] = useState('');
  const [reviewPublic, setReviewPublic] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [notePage, setNotePage] = useState('');
  const [hlText, setHlText] = useState('');
  const [hlPage, setHlPage] = useState('');
  const [hlComment, setHlComment] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadBookCommunity = useCallback(async () => {
    if (!book?._id) return;
    try {
      const [ratRes, revRes, noteRes, hlRes] = await Promise.all([
        ratingsApi.getForBook(book._id),
        reviewsApi.getForBook(book._id),
        notesApi.getForBook(book._id),
        highlightsApi.getForBook(book._id),
      ]);
      setRatingInfo(ratRes?.data || { averageRating: 0, ratingCount: 0, myRating: null });
      setReviews(revRes?.data?.reviews || []);
      setNotes(noteRes?.data?.notes || []);
      setHighlights(hlRes?.data?.highlights || []);
    } catch {
      // Fail softly inside secondary modal tabs
    }
  }, [book?._id]);

  useEffect(() => {
    if (!book?._id) return;
    setImgFailed(false);
    setActiveTab('details');
    setFeedback('');
    loadBookCommunity();
  }, [book?._id, loadBookCommunity]);

  if (!book) return null;

  const record = book.readingRecord;
  const statusInfo = record ? STATUS_MAP[record.status] : null;
  const showCover = Boolean(book.coverImage) && !imgFailed;

  async function handleRate(stars) {
    try {
      const res = await ratingsApi.save(book._id, stars);
      setRatingInfo(res?.data || ratingInfo);
      setFeedback(`Rated ${stars} out of 5.`);
    } catch (err) {
      setFeedback(err.message || 'Could not save rating.');
    }
  }

  async function handleAddReview(e) {
    e.preventDefault();
    try {
      await reviewsApi.create({
        catalogueBookId: book._id,
        content: reviewText.trim(),
        isPublic: reviewPublic,
      });
      setReviewText('');
      setReviewPublic(false);
      await loadBookCommunity();
      setFeedback('Review saved.');
    } catch (err) {
      setFeedback(err.message || 'Could not save review.');
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    try {
      await notesApi.create({
        catalogueBookId: book._id,
        title: noteTitle.trim(),
        content: noteContent.trim(),
        pageNumber: notePage ? Number(notePage) : null,
      });
      setNoteTitle('');
      setNoteContent('');
      setNotePage('');
      await loadBookCommunity();
      setFeedback('Private note saved.');
    } catch (err) {
      setFeedback(err.message || 'Could not save note.');
    }
  }

  async function handleAddHighlight(e) {
    e.preventDefault();
    try {
      await highlightsApi.create({
        catalogueBookId: book._id,
        text: hlText.trim(),
        pageNumber: hlPage ? Number(hlPage) : null,
        comment: hlComment.trim(),
      });
      setHlText('');
      setHlPage('');
      setHlComment('');
      await loadBookCommunity();
      setFeedback('Private highlight saved.');
    } catch (err) {
      setFeedback(err.message || 'Could not save highlight.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#242824]/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalogue-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e2e2dc] bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#e2e2dc] px-6 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6c726c]">
            {book.category}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book details"
            className="rounded-lg p-1.5 text-[#6c726c] transition hover:bg-[#efefea] hover:text-[#242824]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-[#e2e2dc] bg-[#f7f7f4] px-6 py-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === tab.key
                  ? 'bg-[#71866f] text-[#f7f7f4]'
                  : 'text-[#4a504a] hover:bg-[#efefea]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6">
          {feedback && (
            <div className="mb-4 rounded-xl border border-[#c5d0c3] bg-[#e9eee8] px-3.5 py-2 text-xs font-medium text-[#495a47]">
              {feedback}
            </div>
          )}

          {activeTab === 'details' && (
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="mx-auto aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-xl border border-[#e2e2dc] bg-[#efefea] sm:mx-0">
                {showCover ? (
                  <img
                    src={book.coverImage}
                    alt={`Cover of ${book.title}`}
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#8b908b]">
                    <BookOpen className="h-8 w-8" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-4">
                <div>
                  <h2 id="catalogue-detail-title" className="text-xl font-semibold tracking-tight text-[#242824]">
                    {book.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#6c726c]">by {book.author}</p>
                </div>

                {/* Star Rating */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRate(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 text-[#71866f] transition hover:scale-110"
                      >
                        <Star
                          className="h-4 w-4"
                          fill={(ratingInfo.myRating || 0) >= star ? '#71866f' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-[#6c726c]">
                    {ratingInfo.ratingCount > 0
                      ? `${ratingInfo.averageRating}/5 (${ratingInfo.ratingCount})`
                      : 'No ratings yet'}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#6c726c]">
                  {book.publishedYear && <span>Published: <strong className="text-[#242824]">{book.publishedYear}</strong></span>}
                  {book.isbn && <span>ISBN: <strong className="text-[#242824]">{book.isbn}</strong></span>}
                </div>

                <p className="text-sm leading-relaxed text-[#4a504a]">
                  {book.description || 'No description available for this title.'}
                </p>

                <div className="border-t border-[#efefea] pt-4">
                  {record ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusInfo?.badgeClass}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${statusInfo?.dotClass}`} />
                        {statusInfo?.label === 'Reading' ? 'Currently Reading' : statusInfo?.label}
                      </span>
                      <select
                        aria-label="Update reading status"
                        value={record.status}
                        disabled={busy}
                        onChange={(e) => onStatusChange(record.id, e.target.value)}
                        className="rounded-lg border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-1.5 text-xs font-medium text-[#242824] outline-none focus:border-[#71866f]"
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
                        className="inline-flex items-center gap-1 rounded-lg border border-[#e2e2dc] px-3 py-1.5 text-xs font-medium text-[#4a504a] hover:bg-[#efefea]"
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
                              ? 'bg-[#71866f] text-[#f7f7f4] hover:bg-[#5b6d59]'
                              : 'border border-[#e2e2dc] bg-white text-[#242824] hover:bg-[#efefea]'
                          }`}
                        >
                          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                          {opt.value === 'reading' ? 'Currently Reading' : opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-5">
              <form onSubmit={handleAddReview} className="space-y-3">
                <textarea
                  rows={3}
                  required
                  minLength={3}
                  placeholder="Write your thoughts about this book..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] p-3 text-sm text-[#242824] outline-none focus:border-[#71866f] focus:bg-white"
                />
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs text-[#4a504a]">
                    <input
                      type="checkbox"
                      checked={reviewPublic}
                      onChange={(e) => setReviewPublic(e.target.checked)}
                    />
                    Make review public (private by default)
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#71866f] px-4 py-1.5 text-xs font-medium text-[#f7f7f4] hover:bg-[#5b6d59]"
                  >
                    Save Review
                  </button>
                </div>
              </form>
              <div className="divide-y divide-[#efefea]">
                {reviews.length === 0 ? (
                  <p className="py-4 text-xs text-[#6c726c]">No reviews yet.</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="py-3 text-sm">
                      <div className="flex items-center justify-between text-xs text-[#6c726c]">
                        <span className="font-medium text-[#242824]">{rev.authorName}</span>
                        <span className="inline-flex items-center gap-1">
                          {rev.isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                          {rev.isPublic ? 'Public' : 'Private'}
                        </span>
                      </div>
                      <p className="mt-1 text-[#4a504a]">{rev.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-5">
              <form onSubmit={handleAddNote} className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Note title"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="col-span-2 rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-sm outline-none focus:border-[#71866f] focus:bg-white"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Page"
                    value={notePage}
                    onChange={(e) => setNotePage(e.target.value)}
                    className="rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-sm outline-none focus:border-[#71866f] focus:bg-white"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Private note content..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] p-3 text-sm outline-none focus:border-[#71866f] focus:bg-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#71866f] px-4 py-1.5 text-xs font-medium text-[#f7f7f4] hover:bg-[#5b6d59]"
                >
                  Save Private Note
                </button>
              </form>
              <div className="space-y-2">
                {notes.length === 0 ? (
                  <p className="text-xs text-[#6c726c]">No private notes yet.</p>
                ) : (
                  notes.map((n) => (
                    <div key={n._id} className="rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] p-3 text-xs">
                      <div className="flex justify-between font-medium text-[#242824]">
                        <span>{n.title}</span>
                        {n.pageNumber && <span className="text-[#6c726c]">p. {n.pageNumber}</span>}
                      </div>
                      <p className="mt-1 text-[#4a504a]">{n.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'highlights' && (
            <div className="space-y-5">
              <form onSubmit={handleAddHighlight} className="space-y-2.5">
                <textarea
                  rows={2}
                  required
                  placeholder="Highlighted passage..."
                  value={hlText}
                  onChange={(e) => setHlText(e.target.value)}
                  className="w-full rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] p-3 text-sm outline-none focus:border-[#71866f] focus:bg-white"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Comment (optional)"
                    value={hlComment}
                    onChange={(e) => setHlComment(e.target.value)}
                    className="col-span-2 rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-sm outline-none focus:border-[#71866f] focus:bg-white"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Page"
                    value={hlPage}
                    onChange={(e) => setHlPage(e.target.value)}
                    className="rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-sm outline-none focus:border-[#71866f] focus:bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[#71866f] px-4 py-1.5 text-xs font-medium text-[#f7f7f4] hover:bg-[#5b6d59]"
                >
                  Save Highlight
                </button>
              </form>
              <div className="space-y-2">
                {highlights.length === 0 ? (
                  <p className="text-xs text-[#6c726c]">No highlights saved yet.</p>
                ) : (
                  highlights.map((h) => (
                    <blockquote key={h._id} className="rounded-r-xl border-l-2 border-[#71866f] bg-[#f7f7f4] p-3 text-xs">
                      <p className="italic text-[#242824]">&ldquo;{h.text}&rdquo;</p>
                      <p className="mt-1 text-[#6c726c]">
                        {h.pageNumber ? `p. ${h.pageNumber}` : ''}
                        {h.comment ? ` · ${h.comment}` : ''}
                      </p>
                    </blockquote>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
