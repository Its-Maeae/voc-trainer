// src/components/ui/Navbar.tsx
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, BarChart3, Layers, Moon, Sun, Zap } from 'lucide-react';
import { useAppStore } from '@/store';
import clsx from 'clsx';

const navLinks = [
  { href: '/', label: 'Home', icon: BookOpen },
  { href: '/sets', label: 'Sets', icon: Layers },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();
  const { darkMode, toggleDarkMode, userStats, levelInfo } = useAppStore();

  return (
    <header className="sticky top-0 z-50 border-b" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-primary)' }}>
            <Zap size={16} className="text-white" />
          </div>
          <span className="gradient-text">Lexicon</span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                pathname === href
                  ? 'text-white'
                  : 'hover:opacity-100'
              )}
              style={{
                background: pathname === href ? 'var(--accent-primary)' : 'transparent',
                color: pathname === href ? 'white' : 'var(--text-secondary)',
              }}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* XP display */}
          {userStats && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--gold)' }}>⚡</span>
              <span style={{ color: 'var(--text-secondary)' }}>Lv.{userStats.level}</span>
              <div className="w-16 h-1.5 rounded-full" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full transition-all" style={{
                  width: `${levelInfo?.progress ?? 0}%`,
                  background: 'var(--accent-primary)'
                }} />
              </div>
              <span style={{ color: 'var(--text-primary)' }}>{userStats.totalXP} XP</span>
            </div>
          )}

          {/* Streak */}
          {userStats && userStats.currentStreak > 0 && (
            <div className="flex items-center gap-1 text-sm font-semibold" style={{ color: 'var(--warning)' }}>
              <span className="flame">🔥</span>
              {userStats.currentStreak}
            </div>
          )}

          {/* Dark mode */}
          <button
            onClick={toggleDarkMode}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:opacity-80"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex border-t px-4 py-2 gap-1" style={{ borderColor: 'var(--border)' }}>
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center gap-1 py-1 rounded-lg text-xs transition-all"
            style={{
              color: pathname === href ? 'var(--accent-primary)' : 'var(--text-muted)',
              background: pathname === href ? 'var(--accent-glow)' : 'transparent',
            }}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </div>
    </header>
  );
}
