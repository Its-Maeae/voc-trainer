// src/components/training/MultipleChoiceExercise.tsx
'use client';
import { useState } from 'react';
import { TrainingQuestion } from '@/types';
import { CheckCircle, XCircle } from 'lucide-react';
import clsx from 'clsx';

export function MultipleChoiceExercise({
  question,
  onAnswer,
}: {
  question: TrainingQuestion;
  onAnswer: (correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const handleSelect = (option: string) => {
    if (revealed) return;
    setSelected(option);
    setRevealed(true);

    const correct = option === question.answer;
    setTimeout(() => {
      setSelected(null);
      setRevealed(false);
      onAnswer(correct);
    }, 1000);
  };

  const getOptionStyle = (option: string) => {
    if (!revealed) return {};
    if (option === question.answer) {
      return { background: 'rgba(52,211,153,0.15)', borderColor: 'var(--success)', color: 'var(--success)' };
    }
    if (option === selected) {
      return { background: 'rgba(248,113,113,0.15)', borderColor: 'var(--error)', color: 'var(--error)' };
    }
    return { opacity: 0.4 };
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="card p-6 text-center">
        {question.word.category && (
          <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{question.word.category}</div>
        )}
        <div className="font-display text-3xl font-bold">{question.prompt}</div>
        {question.word.difficulty > 1 && (
          <div className="flex justify-center gap-1 mt-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full" style={{
                background: i < question.word.difficulty ? 'var(--warning)' : 'var(--border)'
              }} />
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
        Was bedeutet dieses Wort?
      </p>

      <div className="grid grid-cols-1 gap-3">
        {question.options?.map((option) => (
          <button
            key={option}
            onClick={() => handleSelect(option)}
            className="p-4 rounded-xl text-left font-medium transition-all border"
            style={{
              background: 'var(--bg-card)',
              borderColor: 'var(--border)',
              color: 'var(--text-primary)',
              ...getOptionStyle(option),
            }}
          >
            <div className="flex items-center justify-between">
              <span>{option}</span>
              {revealed && option === question.answer && <CheckCircle size={18} style={{ color: 'var(--success)' }} />}
              {revealed && option === selected && option !== question.answer && <XCircle size={18} style={{ color: 'var(--error)' }} />}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
