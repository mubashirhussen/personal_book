import { BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-stone-900 text-stone-50">
          <BookOpen className="h-5 w-5" />
        </span>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
          404
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          This page does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/dashboard"
            className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-stone-50 transition hover:bg-stone-800"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/catalogue"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
          >
            Book Catalogue
          </Link>
        </div>
      </div>
    </main>
  );
}
