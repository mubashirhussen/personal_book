'use client';

import { ArrowRight, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [loading, user, router]);

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-between px-6 py-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-[#242824]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#242824] text-[#f7f7f4]">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            BookShelf
          </span>
        </div>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 font-medium text-[#4a504a] transition hover:bg-[#efefea]"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-[#71866f] px-3.5 py-2 font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59]"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="my-20 max-w-2xl">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-[#6c726c]">
          Personal Book Manager
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-[#242824] sm:text-5xl">
          A calm space to keep track of every book you read.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#6c726c]">
          Log what you want to read, follow what you are currently reading,
          organize with simple tags, and revisit the books you have completed.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#71866f] px-5 py-3 text-sm font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59]"
          >
            Create your library
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-xl border border-[#cdcdc5] bg-white px-5 py-3 text-sm font-medium text-[#323732] transition hover:bg-[#f7f7f4]"
          >
            Sign in
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#e2e2dc] pt-6 text-xs text-[#6c726c]">
        Built for focused readers — no clutter, just clarity.
      </footer>
    </main>
  );
}
