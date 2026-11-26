// src/components/training/WordOrderExercise.tsx
'use client';
import { useState, useEffect } from 'react';
import { TrainingQuestion } from '@/types';
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react';

export function WordOrderExercise({
  question,
  onAnswer,
}: {
  question: TrainingQuestion;
  onAnswer: (correct: boolean) => void;
}) {
  const [available, setAvailable] = useState<{ word: string; id: number }[]>([]);
  const [selected, setSelected] = useState<{ word: string; id: number }[]>([]);
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    const words = (question.shuffledWords ?? question.answer.split(' ')).map((w, i) => ({
      word: w,
      id: i,
    }));
    setAvailable(words);
    setSelected([]);
    setState('idle');
  }, [question.id]);

  const pick = (item: { word: string; id: number }) => {
    if (state !== 'idle') return;
    setAvailable((prev) => prev.filter((w) => w.id !== item.id));
    setSelected((prev) => [...prev, item]);
  };

  const unpick = (item: { word: string; id: number }) => {
    if (state !== 'idle') return;
    setSelected((prev) => prev.filter((w) => w.id !== item.id));
    setAvailable((prev) => [...prev, item]);
  };

  const reset = () => {
    const words = (question.shuffledWords ?? question.answer.split(' ')).map((w, i) => ({
      word: w,
      id: i,
    }));
    setAvailable(words);
    setSelected([]);
  };

  const handleCheck = () => {
    const answer = selected.map((w) => w.word).join(' ');
    const correct = answer.trim().toLowerCase() === question.answer.trim().toLowerCase();
    setState(correct ? 'correct' : 'wrong');
    setTimeout(() => {
      setState('idle');
      onAnswer(correct);
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Prompt */}
      <div className="card p-5 text-center">
        <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>Bringe die Wörter in die richtige Reihenfolge</p>
        <div className="font-display text-2xl font-bold">{question.prompt}</div>
      </div>

      {/* Drop zone */}
      <div
        className="min-h-[72px] rounded-xl p-3 flex flex-wrap gap-2 border-2 border-dashed transition-all"
        style={{
          borderColor: state === 'correct' ? 'var(--success)' : state === 'wrong' ? 'var(--error)' : 'var(--border-accent)',
          background: state === 'correct' ? 'rgba(52,211,153,0.08)' : state === 'wrong' ? 'rgba(248,113,113,0.08)' : 'var(--bg-card)',
        }}
      >
        {selected.length === 0 && (
          <span className="text-sm m-auto" style={{ color: 'var(--text-muted)' }}>Wörter hier ablegen…</span>
        )}
        {selected.map((item) => (
          <button
            key={item.id}
            onClick={() => unpick(item)}
            className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all hover:opacity-80 active:scale-95"
            style={{ background: 'var(--accent-primary)', color: 'white' }}
          >
            {item.word}
          </button>
        ))}
      </div>

      {state === 'wrong' && (
        <p className="text-sm text-center bounce-in" style={{ color: 'var(--error)' }}>
          Richtig: <strong>{question.answer}</strong>
        </p>
      )}

      {/* Available words */}
      <div className="flex flex-wrap gap-2 min-h-[44px]">
        {available.map((item) => (
          <button
            key={item.id}
            onClick={() => pick(item)}
            className="px-3 py-1.5 rounded-lg text-sm font-medium border transition-all hover:opacity-80 active:scale-95"
            style={{
              background: 'var(--bg-card)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
            }}
          >
            {item.word}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="px-4 py-3 rounded-xl transition-all hover:opacity-80"
          style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
        >
          <RotateCcw size={16} />
        </button>
        <button
          onClick={handleCheck}
          disabled={selected.length === 0 || state !== 'idle'}
          className="flex-1 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-30"
          style={{ background: 'var(--accent-primary)' }}
        >
          {state === 'correct' ? '✓ Richtig!' : state === 'wrong' ? '✗ Falsch' : 'Prüfen'}
        </button>
      </div>
    </div>
  );
}
