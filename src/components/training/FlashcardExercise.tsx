// src/components/training/FlashcardExercise.tsx
'use client';
import { useState } from 'react';
import { TrainingQuestion } from '@/types';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

export function FlashcardExercise({
  question,
  onAnswer,
}: {
  question: TrainingQuestion;
  onAnswer: (correct: boolean) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);

  const handleFlip = () => {
    if (!answered) setFlipped(true);
  };

  const handleResult = (correct: boolean) => {
    setAnswered(true);
    setTimeout(() => {
      setFlipped(false);
      setAnswered(false);
      onAnswer(correct);
    }, 300);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
        Tippe um umzudrehen
      </div>

      {/* Flip card */}
      <div className="flip-card w-full" style={{ height: 260 }} onClick={handleFlip}>
        <div className={`flip-card-inner ${flipped ? 'flipped' : ''}`}>
          {/* Front */}
          <div className="flip-card-front card flex flex-col items-center justify-center p-8 cursor-pointer select-none"
            style={{ background: 'var(--bg-card)' }}>
            {question.word.category && (
              <span className="text-xs px-2 py-1 rounded-full mb-4"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                {question.word.category}
              </span>
            )}
            <div className="font-display text-4xl font-bold text-center mb-3">{question.prompt}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
              {'·'.repeat(Math.floor(Math.random() * 3) + 3)}
            </div>
          </div>

          {/* Back */}
          <div className="flip-card-back flex flex-col items-center justify-center p-8"
            style={{ background: 'var(--accent-primary)' }}>
            <div className="font-display text-4xl font-bold text-center text-white mb-3">
              {question.answer}
            </div>
            {question.word.example && (
              <p className="text-sm text-center text-white/70 mt-2 italic">
                „{question.word.example}"
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Answer buttons (only after flip) */}
      {flipped && !answered && (
        <div className="flex gap-4 w-full bounce-in">
          <button
            onClick={() => handleResult(false)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all hover:opacity-90 active:scale-95"
            style={{ background: '#f87171', color: 'white' }}
          >
            <ThumbsDown size={18} /> Nochmal
          </button>
          <button
            onClick={() => handleResult(true)}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all hover:opacity-90 active:scale-95"
            style={{ background: 'var(--success)', color: 'white' }}
          >
            <ThumbsUp size={18} /> Gewusst!
          </button>
        </div>
      )}

      {!flipped && (
        <button
          onClick={handleFlip}
          className="px-8 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
          style={{ background: 'var(--accent-primary)' }}
        >
          Aufdecken
        </button>
      )}
    </div>
  );
}
