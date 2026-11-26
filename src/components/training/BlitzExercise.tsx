// src/components/training/BlitzExercise.tsx
'use client';
import { useState, useEffect, useRef } from 'react';
import { TrainingQuestion } from '@/types';
import { fuzzyMatch } from '@/lib/training-generator';
import { Zap } from 'lucide-react';

export function BlitzExercise({
  question,
  onAnswer,
}: {
  question: TrainingQuestion;
  onAnswer: (correct: boolean) => void;
}) {
  const timeLimit = question.timeLimit ?? 5;
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [input, setInput] = useState('');
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setTimeLeft(timeLimit);
    setInput('');
    setDone(false);
    inputRef.current?.focus();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setDone(true);
          onAnswer(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [question.id]);

  const handleSubmit = () => {
    if (done) return;
    clearInterval(timerRef.current!);
    const correct = fuzzyMatch(input, question.answer, 0.75);
    setDone(true);
    setTimeout(() => onAnswer(correct), 600);
  };

  const progress = (timeLeft / timeLimit) * 100;
  const urgent = timeLeft <= 2;

  return (
    <div className="flex flex-col gap-5">
      {/* Timer */}
      <div className="flex flex-col items-center gap-2">
        <div
          className={`font-display text-5xl font-bold tabular-nums transition-all ${urgent ? 'shake' : ''}`}
          style={{ color: urgent ? 'var(--error)' : 'var(--accent-primary)' }}
        >
          {timeLeft}
        </div>
        <div className="w-full progress-bar">
          <div
            className="progress-bar-fill transition-all duration-1000"
            style={{
              width: `${progress}%`,
              background: urgent ? 'var(--error)' : 'var(--accent-primary)',
            }}
          />
        </div>
      </div>

      {/* Prompt */}
      <div className="card p-6 text-center" style={{ border: urgent ? '2px solid var(--error)' : undefined }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <Zap size={16} style={{ color: 'var(--warning)' }} />
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--warning)' }}>
            Blitzmodus
          </span>
        </div>
        <div className="font-display text-3xl font-bold">{question.prompt}</div>
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        placeholder="Schnell tippen…"
        disabled={done}
        autoFocus
        className="w-full px-4 py-4 rounded-xl text-lg font-medium outline-none transition-all"
        style={{
          background: 'var(--bg-card)',
          border: `2px solid ${urgent ? 'var(--error)' : 'var(--accent-primary)'}`,
          color: 'var(--text-primary)',
        }}
      />

      <button
        onClick={handleSubmit}
        disabled={!input.trim() || done}
        className="w-full py-3 rounded-xl font-bold text-white transition-all hover:opacity-90 disabled:opacity-30"
        style={{ background: urgent ? 'var(--error)' : 'var(--accent-primary)' }}
      >
        ⚡ Jetzt!
      </button>
    </div>
  );
}
