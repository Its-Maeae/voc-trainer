// src/components/training/SessionResults.tsx
'use client';
import Link from 'next/link';
import { TrainingResult, TrainingQuestion, TrainingMode } from '@/types';
import { useAppStore } from '@/store';
import { getLevelFromXP } from '@/lib/spaced-repetition';
import { RotateCcw, Home, Trophy, Zap, Clock, Target } from 'lucide-react';

interface Props {
  results: TrainingResult[];
  questions: TrainingQuestion[];
  totalXP: number;
  duration: number;
  mode: TrainingMode;
  setId: string;
  reversed?: boolean;
}

export function SessionResults({ results, questions, totalXP, duration, mode, setId, reversed = false }: Props) {
  const { userStats } = useAppStore();
  const correct = results.filter((r) => r.correct).length;
  const accuracy = Math.round((correct / results.length) * 100);
  const levelInfo = userStats ? getLevelFromXP(userStats.totalXP) : null;

  const grade =
    accuracy >= 90 ? { label: 'Ausgezeichnet! 🏆', color: 'var(--gold)' }
    : accuracy >= 75 ? { label: 'Sehr gut! ⭐', color: 'var(--success)' }
    : accuracy >= 60 ? { label: 'Gut gemacht! 👍', color: 'var(--accent-primary)' }
    : { label: 'Weiter üben! 💪', color: 'var(--warning)' };

  const formatDuration = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;

  const wrongWords = results
    .filter((r) => !r.correct)
    .map((r) => questions.find((q) => q.id === r.questionId))
    .filter(Boolean);

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="font-display text-5xl font-bold mb-2" style={{ color: grade.color }}>
          {accuracy}%
        </div>
        <div className="font-display text-xl font-semibold mb-1">{grade.label}</div>
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {correct} von {results.length} Wörtern richtig
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { icon: <Zap size={18} />, label: 'XP verdient', value: `+${totalXP}`, color: 'var(--gold)' },
          { icon: <Clock size={18} />, label: 'Zeit', value: formatDuration(duration), color: 'var(--accent-primary)' },
          { icon: <Target size={18} />, label: 'Genauigkeit', value: `${accuracy}%`, color: 'var(--success)' },
        ].map(({ icon, label, value, color }) => (
          <div key={label} className="card p-3 text-center">
            <div className="flex justify-center mb-1" style={{ color }}>{icon}</div>
            <div className="font-display font-bold text-lg" style={{ color }}>{value}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Level progress */}
      {levelInfo && userStats && (
        <div className="card p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold">Level {userStats.level}</span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Noch {levelInfo.xpForNext} XP bis Level {userStats.level + 1}
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{
              width: `${levelInfo.progress}%`,
              background: 'linear-gradient(90deg, var(--accent-primary), #a78bfa)'
            }} />
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {Math.round(levelInfo.progress)}% bis zum nächsten Level
          </div>
        </div>
      )}

      {/* Wrong words */}
      {wrongWords.length > 0 && (
        <div className="card p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm font-semibold" style={{ color: 'var(--error)' }}>
              Noch lernen ({wrongWords.length})
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {wrongWords.map((q, i) => (
              <div key={i} className="px-2 py-1 rounded-lg text-xs"
                style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--error)', border: '1px solid rgba(248,113,113,0.3)' }}>
                {q?.word.word} → {q?.word.translation}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <Link
          href={`/train/${setId}/session?mode=${mode}&count=${results.length}&run=${Date.now()}${reversed ? '&dir=rev' : ''}`}
          className="flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
          style={{ background: 'var(--accent-primary)' }}
        >
          <RotateCcw size={18} /> Nochmal
        </Link>
        <Link
          href={`/train/${setId}`}
          className="flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all hover:opacity-80"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
        >
          Anderen Modus
        </Link>
        <Link
          href="/"
          className="flex items-center justify-center gap-2 py-2 text-sm transition-all hover:opacity-70"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Home size={15} /> Home
        </Link>
      </div>
    </div>
  );
}
