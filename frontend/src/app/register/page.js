'use client';

import { BookOpen, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors([]);
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      router.replace('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to create account.');
      setFieldErrors(err.errors || []);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#e2e2dc] bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-[#242824]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#242824] text-[#f7f7f4]">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight">BookShelf</span>
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight text-[#242824]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-[#6c726c]">
          Start building your personal reading list.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#cdcdc5] bg-[#efefea] px-4 py-3 text-sm text-[#242824]"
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-sm font-medium text-[#4a504a]"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-[#cdcdc5] bg-white px-3.5 py-2.5 text-sm text-[#242824] outline-none transition placeholder:text-[#8b908b] focus:border-[#71866f] focus:ring-2 focus:ring-[#242824]/10"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-[#4a504a]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#cdcdc5] bg-white px-3.5 py-2.5 text-sm text-[#242824] outline-none transition placeholder:text-[#8b908b] focus:border-[#71866f] focus:ring-2 focus:ring-[#242824]/10"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-[#4a504a]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[#cdcdc5] bg-white px-3.5 py-2.5 text-sm text-[#242824] outline-none transition placeholder:text-[#8b908b] focus:border-[#71866f] focus:ring-2 focus:ring-[#242824]/10"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#71866f] px-4 py-2.5 text-sm font-medium text-[#f7f7f4] transition hover:bg-[#5b6d59] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6c726c]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-[#242824] underline underline-offset-4 hover:text-[#4a504a]"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
