// src/components/training/TypingExercise.tsx
'use client';
import { useState, useRef, useEffect } from 'react';
import { TrainingQuestion } from '@/types';
import { fuzzyMatch } from '@/lib/training-generator';
import { CheckCircle, XCircle, ArrowRight, Lightbulb } from 'lucide-react';

export function TypingExercise({
  question,
  onAnswer,
  fuzzy = false,
}: {
  question: TrainingQuestion;
  onAnswer: (correct: boolean) => void;
  fuzzy?: boolean;
}) {
  const [input, setInput] = useState('');
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hint, setHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInput('');
    setState('idle');
    setHint(false);
    inputRef.current?.focus();
  }, [question.id]);

  const handleSubmit = () => {
    if (!input.trim() || state !== 'idle') return;

    const isCorrect = fuzzy
      ? fuzzyMatch(input, question.answer)
      : input.trim().toLowerCase() === question.answer.toLowerCase();

    setState(isCorrect ? 'correct' : 'wrong');

    setTimeout(() => {
      setState('idle');
      onAnswer(isCorrect);
    }, 1200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  const borderColor = state === 'correct'
    ? 'var(--success)'
    : state === 'wrong'
    ? 'var(--error)'
    : input.length > 0
    ? 'var(--accent-primary)'
    : 'var(--border)';

  return (
    <div className="flex flex-col gap-5">
      {/* Prompt card */}
      <div className="card p-6 text-center">
        {question.word.category && (
          <div className="text-xs mb-2 px-2 py-1 rounded-full inline-block" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
            {question.word.category}
          </div>
        )}
        <div className="font-display text-3xl font-bold my-2">{question.prompt}</div>
        {question.word.example && hint && (
          <p className="text-sm mt-3 italic bounce-in" style={{ color: 'var(--text-secondary)' }}>
            💡 {question.word.example}
          </p>
        )}
      </div>

      {/* Input */}
      <div className="relative">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Deine Antwort..."
          disabled={state !== 'idle'}
          className="w-full px-4 py-4 rounded-xl text-lg font-medium outline-none transition-all"
          style={{
            background: 'var(--bg-card)',
            border: `2px solid ${borderColor}`,
            color: 'var(--text-primary)',
            caretColor: 'var(--accent-primary)',
          }}
        />
        {state === 'correct' && <CheckCircle size={24} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--success)' }} />}
        {state === 'wrong' && <XCircle size={24} className="absolute right-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--error)' }} />}
      </div>

      {/* Feedback */}
      {state === 'wrong' && (
        <div className="text-sm text-center bounce-in" style={{ color: 'var(--error)' }}>
          Richtig wäre: <strong>{question.answer}</strong>
        </div>
      )}

      {fuzzy && state === 'correct' && input.toLowerCase() !== question.answer.toLowerCase() && (
        <div className="text-xs text-center" style={{ color: 'var(--success)' }}>
          ✓ Nah dran! (Richtig: {question.answer})
        </div>
      )}

      <div className="flex gap-3">
        {question.word.example && !hint && (
          <button
            onClick={() => setHint(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all hover:opacity-80"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
          >
            <Lightbulb size={14} /> Tipp
          </button>
        )}
        <button
          onClick={handleSubmit}
          disabled={!input.trim() || state !== 'idle'}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-30"
          style={{ background: 'var(--accent-primary)' }}
        >
          Prüfen <ArrowRight size={18} />
        </button>
      </div>

      <button
        onClick={() => onAnswer(false)}
        className="text-xs text-center hover:opacity-70 transition-opacity"
        style={{ color: 'var(--text-muted)' }}
      >
        Überspringen
      </button>
    </div>
  );
}
