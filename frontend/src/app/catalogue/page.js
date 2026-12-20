'use client';

import {
  ChevronLeft,
  ChevronRight,
  Library,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import CatalogueBookCard from '@/components/CatalogueBookCard';
import CatalogueDetailModal from '@/components/CatalogueDetailModal';
import { useAuth } from '@/context/AuthContext';
import { catalogueApi, myBooksApi } from '@/lib/api';
import { BOOK_STATUS_OPTIONS } from '@/lib/constants';

export default function CataloguePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalCatalogueBooks, setTotalCatalogueBooks] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 18,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sort, setSort] = useState('title');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [busyBookId, setBusyBookId] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  function showSuccess(message) {
    setSuccessMessage(message);
    window.setTimeout(() => {
      setSuccessMessage((current) => (current === message ? '' : current));
    }, 3000);
  }

  const loadCategories = useCallback(async () => {
    if (!user) return;
    try {
      const res = await catalogueApi.categories();
      setCategories(res?.data?.categories || []);
      setTotalCatalogueBooks(res?.data?.totalBooks || 0);
    } catch {
      // Non-fatal; main list reports errors
    }
  }, [user]);

  const loadCatalogue = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');

    try {
      const res = await catalogueApi.list({
        q: searchQuery,
        category: selectedCategory,
        status: selectedStatus,
        sort,
        page,
        limit: 18,
      });

      const items = res?.data?.items || [];
      setBooks(items);
      setPagination(
        res?.data?.pagination || { total: 0, page: 1, limit: 18, totalPages: 1 }
      );

      // Keep modal book synced if open
      setSelectedBook((current) => {
        if (!current) return null;
        return items.find((item) => item._id === current._id) || current;
      });
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Unable to load the book catalogue.');
    } finally {
      setLoading(false);
    }
  }, [user, searchQuery, selectedCategory, selectedStatus, sort, page, router]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  }

  function clearFilters() {
    setSearchInput('');
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedStatus('');
    setSort('title');
    setPage(1);
  }

  async function handleAddBook(catalogueBookId, status = 'want-to-read') {
    setBusyBookId(catalogueBookId);
    setError('');
    try {
      const res = await myBooksApi.add({ catalogueBookId, status });
      const newRecord = res?.data?.item;
      if (newRecord) {
        const readingRecord = {
          id: newRecord.id,
          status: newRecord.status,
          updatedAt: newRecord.updatedAt,
        };
        setBooks((prev) =>
          prev.map((book) =>
            book._id === catalogueBookId ? { ...book, readingRecord } : book
          )
        );
        setSelectedBook((prev) =>
          prev && prev._id === catalogueBookId ? { ...prev, readingRecord } : prev
        );
      }
      showSuccess('Added to your personal reading list.');
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not add book.');
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleStatusChange(recordId, newStatus) {
    const targetBook = books.find((b) => b.readingRecord?.id === recordId);
    setBusyBookId(targetBook?._id || recordId);
    setError('');

    try {
      await myBooksApi.updateStatus(recordId, newStatus);
      setBooks((prev) =>
        prev.map((book) =>
          book.readingRecord?.id === recordId
            ? {
                ...book,
                readingRecord: { ...book.readingRecord, status: newStatus },
              }
            : book
        )
      );
      setSelectedBook((prev) =>
        prev && prev.readingRecord?.id === recordId
          ? {
              ...prev,
              readingRecord: { ...prev.readingRecord, status: newStatus },
            }
          : prev
      );
      showSuccess('Reading status updated.');
      if (selectedStatus && selectedStatus !== newStatus) {
        await loadCatalogue();
      }
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not update reading status.');
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleRemoveBook(recordId, title) {
    const confirmed = window.confirm(
      `Remove "${title}" from your personal reading list?`
    );
    if (!confirmed) return;

    const targetBook = books.find((b) => b.readingRecord?.id === recordId);
    setBusyBookId(targetBook?._id || recordId);
    setError('');

    try {
      await myBooksApi.remove(recordId);
      setBooks((prev) =>
        prev.map((book) =>
          book.readingRecord?.id === recordId
            ? { ...book, readingRecord: null }
            : book
        )
      );
      setSelectedBook((prev) =>
        prev && prev.readingRecord?.id === recordId
          ? { ...prev, readingRecord: null }
          : prev
      );
      showSuccess('Removed from your personal reading list.');
      if (selectedStatus) {
        await loadCatalogue();
      }
    } catch (err) {
      if (err.status === 401) {
        router.replace('/login');
        return;
      }
      setError(err.message || 'Could not remove book.');
    } finally {
      setBusyBookId(null);
    }
  }

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#6c726c]" />
      </main>
    );
  }

  const hasFilters = Boolean(searchQuery || selectedCategory || selectedStatus);

  return (
    <AppShell>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#242824]">
              Book Catalogue
            </h1>
            <p className="mt-1 text-sm text-[#6c726c]">
              Discover curated titles across 10 categories and track your own reading progress.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e2dc] bg-white px-3 py-1 text-xs font-medium text-[#4a504a]">
            <Library className="h-3.5 w-3.5 text-[#6c726c]" />
            {totalCatalogueBooks} books in catalogue
          </span>
        </div>

        {/* Search & Filters */}
        <section className="space-y-3 rounded-2xl border border-[#e2e2dc] bg-white p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b908b]" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by title or author..."
                  className="w-full rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] py-2 pl-9 pr-3 text-sm text-[#242824] outline-none transition placeholder:text-[#8b908b] focus:border-[#71866f] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#71866f] px-4 py-2 text-sm font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59]"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-xs font-medium text-[#4a504a] outline-none focus:border-[#71866f] focus:bg-white sm:text-sm"
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name} ({cat.count})
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by reading status"
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-xs font-medium text-[#4a504a] outline-none focus:border-[#71866f] focus:bg-white sm:text-sm"
              >
                <option value="">All statuses</option>
                {BOOK_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value === 'reading' ? 'Currently Reading' : opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort books"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#e2e2dc] bg-[#f7f7f4] px-3 py-2 text-xs font-medium text-[#4a504a] outline-none focus:border-[#71866f] focus:bg-white sm:text-sm"
              >
                <option value="title">Title (A–Z)</option>
                <option value="year-desc">Newest first</option>
                <option value="year-asc">Oldest first</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#e2e2dc] bg-white px-3 py-2 text-xs font-medium text-[#6c726c] transition hover:bg-[#f7f7f4] hover:text-[#242824]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          <p className="text-xs text-[#6c726c]">
            Showing <strong className="text-[#4a504a]">{books.length}</strong> of{' '}
            <strong className="text-[#4a504a]">{pagination.total}</strong> matching book
            {pagination.total === 1 ? '' : 's'}
          </p>
        </section>

        {successMessage && (
          <div
            role="status"
            className="rounded-xl border border-[#c5d0c3] bg-[#e9eee8] px-4 py-3 text-sm text-[#495a47]"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#cdcdc5] bg-[#efefea] px-4 py-3 text-sm text-[#242824]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-[#e2e2dc] bg-white py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#8b908b]" />
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cdcdc5] bg-white px-6 py-16 text-center">
            <Library className="mx-auto h-8 w-8 text-[#cdcdc5]" />
            <h2 className="mt-3 text-base font-medium text-[#242824]">
              No catalogue books found
            </h2>
            <p className="mt-1 text-sm text-[#6c726c]">
              {hasFilters
                ? 'Try changing your search query, category, or reading status filter.'
                : 'The catalogue has not been seeded yet.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl border border-[#cdcdc5] bg-white px-4 py-2 text-sm font-medium text-[#4a504a] hover:bg-[#f7f7f4]"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <section
              aria-label="Catalogue books"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
            >
              {books.map((book) => (
                <CatalogueBookCard
                  key={book._id}
                  book={book}
                  busy={busyBookId === book._id}
                  onSelect={setSelectedBook}
                  onAdd={handleAddBook}
                  onStatusChange={handleStatusChange}
                  onRemove={handleRemoveBook}
                />
              ))}
            </section>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <nav
                aria-label="Catalogue pagination"
                className="flex items-center justify-between rounded-2xl border border-[#e2e2dc] bg-white px-4 py-3"
              >
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e2e2dc] bg-white px-3 py-1.5 text-xs font-medium text-[#4a504a] transition hover:bg-[#f7f7f4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                <span className="text-xs text-[#6c726c]">
                  Page <strong className="text-[#242824]">{pagination.page}</strong> of{' '}
                  <strong className="text-[#242824]">{pagination.totalPages}</strong>
                </span>

                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(pagination.totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e2e2dc] bg-white px-3 py-1.5 text-xs font-medium text-[#4a504a] transition hover:bg-[#f7f7f4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      <CatalogueDetailModal
        book={selectedBook}
        busy={Boolean(selectedBook && busyBookId === selectedBook._id)}
        onClose={() => setSelectedBook(null)}
        onAdd={handleAddBook}
        onStatusChange={handleStatusChange}
        onRemove={handleRemoveBook}
      />
    </AppShell>
  );
}
