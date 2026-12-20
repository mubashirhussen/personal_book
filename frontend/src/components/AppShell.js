'use client';

import {
  Bookmark,
  BookOpen,
  Calendar,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const NAV_GROUPS = [
  {
    label: 'Library',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: BookOpen },
      { href: '/catalogue', label: 'Book Catalogue', icon: Library },
      { href: '/my-books', label: 'My Books', icon: Bookmark },
      { href: '/discover', label: 'Discover', icon: Sparkles },
    ],
  },
  {
    label: 'Progress',
    items: [
      { href: '/goals', label: 'Reading Goals', icon: Target },
      { href: '/challenges', label: 'Challenges', icon: Trophy },
      { href: '/calendar', label: 'Calendar', icon: Calendar },
    ],
  },
  {
    label: 'Reflection',
    items: [
      { href: '/reviews', label: 'Reviews & Notes', icon: MessageSquare },
    ],
  },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const initials = (user?.name || 'R')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  function renderNavContent(onNavigate) {
    return (
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div className="flex items-center justify-between px-5 py-5">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-2.5 text-[#242824]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#242824] text-[#f7f7f4]">
              <BookOpen className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              BookShelf
            </span>
          </Link>
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#6c726c] hover:bg-[#efefea] hover:text-[#242824] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation groups */}
        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-6 overflow-y-auto px-3 py-2"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8b908b]">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onNavigate}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        active
                          ? 'bg-[#71866f] text-[#f7f7f4]'
                          : 'text-[#4a504a] hover:bg-[#efefea] hover:text-[#242824]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {user?.role === 'admin' && (
            <div>
              <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#8b908b]">
                Administration
              </p>
              <Link
                href="/admin"
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  pathname === '/admin'
                    ? 'bg-[#71866f] text-[#f7f7f4]'
                    : 'text-[#4a504a] hover:bg-[#efefea] hover:text-[#242824]'
                }`}
              >
                <Shield className="h-4 w-4 shrink-0" />
                <span>Admin Panel</span>
              </Link>
            </div>
          )}
        </nav>

        {/* User profile & logout */}
        <div className="border-t border-[#e2e2dc] p-3">
          <div className="flex items-center gap-2.5 rounded-xl px-2.5 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e9eee8] text-xs font-semibold text-[#495a47]">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#242824]">
                {user?.name || 'Reader'}
              </p>
              <p className="truncate text-[11px] text-[#6c726c]">
                {user?.email || ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#4a504a] transition hover:bg-[#efefea] hover:text-[#242824]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f4] text-[#242824]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e2e2dc] bg-[#f7f7f4]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2 text-[#242824]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#242824] text-[#f7f7f4]">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight">BookShelf</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="rounded-lg border border-[#e2e2dc] bg-white p-2 text-[#242824] hover:bg-[#efefea]"
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#242824]/35 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#e2e2dc] bg-[#ffffff]">
            {renderNavContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar + Main Content */}
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-[#e2e2dc] bg-[#ffffff] lg:block">
          {renderNavContent(null)}
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
