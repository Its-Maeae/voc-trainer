// src/app/page.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, BookOpen, Zap, TrendingUp, Clock, Star } from 'lucide-react';
import { useAppStore } from '@/store';
import { VocabSet } from '@/types';

export default function HomePage() {
  const { userStats, setUserStats } = useAppStore();
  const [sets, setSets] = useState<VocabSet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/sets').then(r => r.json()),
      fetch('/api/stats').then(r => r.json()),
    ]).then(([setsData, statsData]) => {
      setSets(setsData);
      setUserStats(statsData);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="mb-10">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">
          Guten Morgen! 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {userStats?.currentStreak ? (
            <><span className="flame">🔥</span> <strong style={{ color: 'var(--warning)' }}>{userStats.currentStreak} Tage</strong> Streak – weiter so!</>
          ) : 'Bereit zum Lernen? Starte eine Session.'}
        </p>
      </div>

      {/* Stats strip */}
      {userStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Gesamt XP', value: userStats.totalXP, icon: '⚡', color: 'var(--gold)' },
            { label: 'Level', value: userStats.level, icon: '🏆', color: 'var(--accent-primary)' },
            { label: 'Streak', value: `${userStats.currentStreak}d`, icon: '🔥', color: 'var(--warning)' },
            { label: 'Vokabelsets', value: sets.length, icon: '📚', color: 'var(--success)' },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="card p-4">
              <div className="flex items-center gap-2 mb-1">
                <span>{icon}</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
              </div>
              <div className="font-display text-2xl font-bold" style={{ color }}>{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Sets */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-semibold">Meine Vokabelsets</h2>
        <Link
          href="/sets/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90 active:scale-95"
          style={{ background: 'var(--accent-primary)' }}
        >
          <Plus size={16} />
          Neues Set
        </Link>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-5 h-36 animate-pulse" style={{ background: 'var(--bg-card)' }} />
          ))}
        </div>
      ) : sets.length === 0 ? (
        <div className="card p-12 text-center">
          <BookOpen size={40} className="mx-auto mb-4 opacity-30" />
          <p className="font-display text-lg font-semibold mb-2">Noch keine Sets</p>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            Erstelle dein erstes Vokabelset und beginne mit dem Lernen.
          </p>
          <Link
            href="/sets/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-medium"
            style={{ background: 'var(--accent-primary)' }}
          >
            <Plus size={16} /> Erstes Set erstellen
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sets.map((set) => (
            <SetCard key={set.id} set={set} />
          ))}
        </div>
      )}
    </div>
  );
}

function SetCard({ set }: { set: VocabSet }) {
  return (
    <div className="card p-5 flex flex-col gap-3 group">
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold text-lg"
          style={{ background: set.color }}
        >
          {set.name[0]}
        </div>
        <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
          {set._count?.words ?? 0} Wörter
        </span>
      </div>

      <div>
        <h3 className="font-display font-semibold text-base mb-0.5">{set.name}</h3>
        {set.description && (
          <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{set.description}</p>
        )}
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          {set.sourceLanguage} → {set.targetLanguage}
        </p>
      </div>

      <div className="flex gap-2 mt-auto pt-2" style={{ borderTop: '1px solid var(--border)' }}>
        <Link
          href={`/train/${set.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-white transition-all hover:opacity-90"
          style={{ background: 'var(--accent-primary)' }}
        >
          <Zap size={13} /> Trainieren
        </Link>
        <Link
          href={`/sets/${set.id}`}
          className="px-3 py-2 rounded-lg text-xs font-medium transition-all hover:opacity-80"
          style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
        >
          Bearbeiten
        </Link>
      </div>
    </div>
  );
}
