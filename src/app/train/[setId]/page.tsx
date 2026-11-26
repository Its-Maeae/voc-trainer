// src/app/train/[setId]/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { VocabSet, TrainingMode } from '@/types';
import { ArrowLeft, Zap, RotateCcw, CheckSquare, AlignLeft, Keyboard, Layers, AlignJustify, Timer, Target, Spell } from 'lucide-react';
import Link from 'next/link';

const MODES: { id: TrainingMode; label: string; desc: string; icon: string; color: string; difficulty: string }[] = [
  { id: 'flashcard', label: 'Karteikarten', desc: 'Flip-Karten zum Einprägen', icon: '🃏', color: '#6366f1', difficulty: 'Leicht' },
  { id: 'classic', label: 'Klassisch', desc: 'Wort → Übersetzung', icon: '📖', color: '#8b5cf6', difficulty: 'Leicht' },
  { id: 'reverse', label: 'Umgekehrt', desc: 'Übersetzung → Wort', icon: '↩️', color: '#7c3aed', difficulty: 'Mittel' },
  { id: 'multipleChoice', label: 'Multiple Choice', desc: '4 Antwortmöglichkeiten', icon: '☑️', color: '#0ea5e9', difficulty: 'Leicht' },
  { id: 'fillBlank', label: 'Lückentext', desc: 'Fehlende Wörter ergänzen', icon: '✏️', color: '#06b6d4', difficulty: 'Mittel' },
  { id: 'typing', label: 'Tippen', desc: 'Mit Fuzzy-Autokorrektur', icon: '⌨️', color: '#10b981', difficulty: 'Mittel' },
  { id: 'spelling', label: 'Buchstabieren', desc: 'Genaue Schreibweise eingeben', icon: '🔤', color: '#f59e0b', difficulty: 'Schwer' },
  { id: 'wordOrder', label: 'Satzbau', desc: 'Wörter in richtige Reihenfolge', icon: '🔀', color: '#ef4444', difficulty: 'Schwer' },
  { id: 'matching', label: 'Zuordnen', desc: 'Paare finden', icon: '🎯', color: '#ec4899', difficulty: 'Mittel' },
  { id: 'blitz', label: 'Blitzmodus', desc: '5 Sekunden Zeitdruck!', icon: '⚡', color: '#f97316', difficulty: 'Extrem' },
];

export default function TrainSetPage() {
  const { setId } = useParams<{ setId: string }>();
  const router = useRouter();
  const [set, setSet] = useState<VocabSet | null>(null);
  const [count, setCount] = useState<number | 'all'>(10);
  const [reversed, setReversed] = useState(false);

  useEffect(() => {
    fetch(`/api/sets/${setId}`).then(r => r.json()).then(setSet);
  }, [setId]);

  const startTraining = (mode: TrainingMode) => {
    router.push(`/train/${setId}/session?mode=${mode}&count=${count}&run=${Date.now()}${reversed ? '&dir=rev' : ''}`);
  };

  if (!set) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card p-8 animate-pulse" style={{ height: 200 }} />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/" className="flex items-center gap-2 text-sm mb-6 hover:opacity-70 transition-opacity" style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft size={16} /> Zurück
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
            style={{ background: set.color }}>
            {set.name[0]}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">{set.name}</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{set._count?.words} Vokabeln · {set.sourceLanguage} → {set.targetLanguage}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-4">
          <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Vokabeln pro Session:</label>
          {([5, 10, 20, 'all'] as (number | 'all')[]).map((n) => (
            <button
              key={n}
              onClick={() => setCount(n)}
              className="px-3 py-1 rounded-lg text-sm transition-all"
              style={{
                background: n === count ? 'var(--accent-primary)' : 'var(--bg-card)',
                color: n === count ? 'white' : 'var(--text-secondary)',
                border: '1px solid var(--border)',
              }}
            >
              {n === 'all' ? `Alle${set._count?.words ? ` (${set._count.words})` : ''}` : n}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 mt-3 flex-wrap">
          <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Richtung:</label>
          {[
            { rev: false, label: `${set.sourceLanguage} → ${set.targetLanguage}` },
            { rev: true, label: `${set.targetLanguage} → ${set.sourceLanguage}` },
          ].map((d) => (
            <button
              key={String(d.rev)}
              onClick={() => setReversed(d.rev)}
              className="px-3 py-1 rounded-lg text-sm transition-all"
              style={{
                background: d.rev === reversed ? 'var(--accent-primary)' : 'var(--bg-card)',
                color: d.rev === reversed ? 'white' : 'var(--text-secondary)',
                border: '1px solid var(--border)',
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
        {reversed && (
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            Gilt für alle Modi außer Lückentext und Satzbau (dort ist der Satz immer in der Originalsprache).
          </p>
        )}
      </div>

      <h2 className="font-display text-lg font-semibold mb-4">Trainingsmodus wählen</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            onClick={() => startTraining(mode.id)}
            className="card p-4 flex items-center gap-4 text-left hover:border-opacity-80 active:scale-98 transition-all"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: `${mode.color}22` }}>
              {mode.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-semibold text-sm">{mode.label}</span>
                <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{
                    background: `${mode.color}22`,
                    color: mode.color,
                  }}>
                  {mode.difficulty}
                </span>
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{mode.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
