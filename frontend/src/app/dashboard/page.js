'use client';

import {
  BookOpen,
  Loader2,
  LogOut,
  Plus,
  Tag,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppHeader from '@/components/AppHeader';
import BookCard from '@/components/BookCard';
import BookFormModal from '@/components/BookFormModal';
import StatsCards from '@/components/StatsCards';
import { useAuth } from '@/context/AuthContext';
import { booksApi, dashboardApi } from '@/lib/api';
import { BOOK_STATUS_OPTIONS } from '@/lib/constants';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState(null);
  const [books, setBooks] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [statusFilter, setStatusFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [tagInput, setTagInput] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingBook, setEditingBook] = useState(null);
  const [updatingBookId, setUpdatingBookId] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setError('');
    setLoadingData(true);

    try {
      const [statsRes, booksRes] = await Promise.all([
        dashboardApi.stats(),
        booksApi.list({ status: statusFilter, tag: tagFilter }),
      ]);
      setStats(statsRes?.data || null);
      setBooks(booksRes?.data?.books || []);
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Unable to load your library.');
    } finally {
      setLoadingData(false);
    }
  }, [user, statusFilter, tagFilter, router]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function openCreateModal() {
    setModalMode('create');
    setEditingBook(null);
    setModalOpen(true);
  }

  function openEditModal(book) {
    setModalMode('edit');
    setEditingBook(book);
    setModalOpen(true);
  }

  function showSuccess(message) {
    setSuccessMessage(message);
    window.setTimeout(() => {
      setSuccessMessage((current) => (current === message ? '' : current));
    }, 3000);
  }

  async function handleSaveBook(payload) {
    if (modalMode === 'edit' && editingBook) {
      await booksApi.update(editingBook._id, payload);
      showSuccess('Book updated successfully.');
    } else {
      await booksApi.create(payload);
      showSuccess('Book added to your shelf.');
    }
    await loadDashboard();
  }

  async function handleStatusChange(bookId, newStatus) {
    setUpdatingBookId(bookId);
    setError('');
    try {
      await booksApi.update(bookId, { status: newStatus });
      showSuccess('Reading status updated.');
      await loadDashboard();
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not update reading status.');
    } finally {
      setUpdatingBookId(null);
    }
  }

  async function handleDeleteBook(book) {
    const confirmed = window.confirm(`Remove "${book.title}" from your collection?`);
    if (!confirmed) return;

    setError('');
    try {
      await booksApi.remove(book._id);
      showSuccess('Book removed from your shelf.');
      await loadDashboard();
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not delete book.');
    }
  }

  function handleTagFilterSubmit(event) {
    event.preventDefault();
    setTagFilter(tagInput.trim().toLowerCase());
  }

  function handleTagClick(tag) {
    setTagInput(tag);
    setTagFilter(tag);
  }

  function clearFilters() {
    setStatusFilter('');
    setTagFilter('');
    setTagInput('');
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-stone-500" />
      </main>
    );
  }

  const hasFilters = Boolean(statusFilter || tagFilter);

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              Your reading collection
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Track progress, organize by tag, and keep your shelf uncluttered.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-stone-50 transition hover:bg-stone-800"
          >
            <Plus className="h-4 w-4" />
            Add book
          </button>
        </div>

        <StatsCards stats={stats} loading={loadingData && !stats} />

        {/* Filter Bar */}
        <section className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === ''
                  ? 'bg-stone-900 text-stone-50'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              All
            </button>
            {BOOK_STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatusFilter(option.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === option.value
                    ? 'bg-stone-900 text-stone-50'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleTagFilterSubmit}
            className="flex items-center gap-2"
          >
            <div className="relative">
              <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Filter by tag..."
                className="w-44 rounded-lg border border-stone-200 bg-stone-50 py-1.5 pl-8 pr-3 text-xs text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:bg-white sm:w-48"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-50"
            >
              Apply
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                aria-label="Clear filters"
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </section>

        {successMessage && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Book List */}
        {loadingData ? (
          <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-16">
            <Loader2 className="h-5 w-5 animate-spin text-stone-400" />
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-stone-300" />
            <h2 className="mt-3 text-base font-medium text-stone-900">
              {hasFilters ? 'No matching books found' : 'Your shelf is empty'}
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              {hasFilters
                ? 'Try clearing your status or tag filter.'
                : 'Add your first book to begin tracking your reading.'}
            </p>
            <div className="mt-5">
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 transition hover:bg-stone-800"
                >
                  <Plus className="h-4 w-4" />
                  Add your first book
                </button>
              )}
            </div>
          </div>
        ) : (
          <section
            aria-label="Book collection"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {books.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                updating={updatingBookId === book._id}
                onStatusChange={handleStatusChange}
                onEdit={openEditModal}
                onDelete={handleDeleteBook}
                onTagClick={handleTagClick}
              />
            ))}
          </section>
        )}
      </main>

      <BookFormModal
        isOpen={modalOpen}
        mode={modalMode}
        initialBook={editingBook}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveBook}
      />
    </div>
  );
}
