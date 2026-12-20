'use client';

import {
  Bookmark,
  BookOpen,
  Calendar,
  Library,
  LogOut,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function AppHeader() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: BookOpen },
    { href: '/catalogue', label: 'Catalogue', icon: Library },
    { href: '/my-books', label: 'My Books', icon: Bookmark },
    { href: '/goals', label: 'Goals', icon: Target },
    { href: '/reviews', label: 'Reviews', icon: MessageSquare },
    { href: '/discover', label: 'Discover', icon: Sparkles },
    { href: '/challenges', label: 'Challenges', icon: Trophy },
    { href: '/calendar', label: 'Calendar', icon: Calendar },
  ];

  if (user?.role === 'admin') {
    navItems.push({ href: '/admin', label: 'Admin', icon: Shield });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-2 text-stone-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-stone-50">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="hidden text-sm font-semibold tracking-tight xl:inline">
              BookShelf
            </span>
          </Link>

          <nav
            className="flex items-center gap-1 overflow-x-auto"
            aria-label="Main navigation"
          >
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-stone-900 text-stone-50'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    </header>
  );
}
