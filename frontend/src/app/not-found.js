import { BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e2dc] bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#242824] text-[#f7f7f4]">
          <BookOpen className="h-5 w-5" />
        </span>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-[#6c726c]">
          404
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#242824]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[#6c726c]">
          This page does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/dashboard"
            className="rounded-xl bg-[#71866f] px-4 py-2 text-sm font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59]"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/catalogue"
            className="rounded-xl border border-[#cdcdc5] bg-white px-4 py-2 text-sm font-medium text-[#4a504a] transition hover:bg-[#f7f7f4]"
          >
            Book Catalogue
          </Link>
        </div>
      </div>
    </main>
  );
}
