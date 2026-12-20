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
        <div className="flex items-center gap-2.5 text-stone-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-stone-50">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            BookShelf
          </span>
        </div>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 font-medium text-stone-700 transition hover:bg-stone-100"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-stone-900 px-3.5 py-2 font-medium text-stone-50 transition hover:bg-stone-800"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="my-20 max-w-2xl">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-stone-500">
          Personal Book Manager
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          A calm space to keep track of every book you read.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-stone-600">
          Log what you want to read, follow what you are currently reading,
          organize with simple tags, and revisit the books you have completed.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-800"
          >
            Create your library
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-800 transition hover:bg-stone-50"
          >
            Sign in
          </Link>
        </div>
      </section>

      <footer className="border-t border-stone-200 pt-6 text-xs text-stone-500">
        Built for focused readers — no clutter, just clarity.
      </footer>
    </main>
  );
}
