// src/app/train/[setId]/session/page.tsx
'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { Word, TrainingMode, TrainingQuestion, TrainingResult } from '@/types';
import { generateSession, fuzzyMatch } from '@/lib/training-generator';
import { calculateXP, getQualityFromResult } from '@/lib/spaced-repetition';
import { useAppStore } from '@/store';
import { FlashcardExercise } from '@/components/training/FlashcardExercise';
import { MultipleChoiceExercise } from '@/components/training/MultipleChoiceExercise';
import { TypingExercise } from '@/components/training/TypingExercise';
import { WordOrderExercise } from '@/components/training/WordOrderExercise';
import { BlitzExercise } from '@/components/training/BlitzExercise';
import { SessionResults } from '@/components/training/SessionResults';
import { ArrowLeft, X } from 'lucide-react';

export default function SessionPage() {
  const { setId } = useParams<{ setId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const mode = (searchParams.get('mode') ?? 'classic') as TrainingMode;
  const countParam = searchParams.get('count') ?? '10';
  const count: number | 'all' = countParam === 'all' ? 'all' : Number(countParam) || 10;
  const reversed = searchParams.get('dir') === 'rev';
  const run = searchParams.get('run') ?? '0'; // changes on "Nochmal" so a fresh session is generated

  const { sessionStreak, incrementStreak, resetStreak, addXP, setNotification } = useAppStore();

  const [questions, setQuestions] = useState<TrainingQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [results, setResults] = useState<TrainingResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionDone, setSessionDone] = useState(false);
  const [totalXPEarned, setTotalXPEarned] = useState(0);
  const sessionStart = useRef(Date.now());
  const questionStart = useRef(Date.now());

  useEffect(() => {
    setLoading(true);
    setSessionDone(false);
    setCurrentIdx(0);
    setResults([]);
    setTotalXPEarned(0);
    sessionStart.current = Date.now();
    fetch(`/api/sets/${setId}/words`)
      .then(r => r.json())
      .then((words: Word[]) => {
        const qs = generateSession(words, mode, count, reversed);
        setQuestions(qs);
        setLoading(false);
        questionStart.current = Date.now();
      });
  }, [setId, mode, count, reversed, run]);

  const handleAnswer = useCallback(async (correct: boolean, skipped = false) => {
    if (currentIdx >= questions.length) return;

    const question = questions[currentIdx];
    const timeSpent = Date.now() - questionStart.current;
    const xp = skipped ? 0 : calculateXP(correct, mode, sessionStreak, timeSpent);
    const quality = getQualityFromResult(correct, timeSpent, question.timeLimit);

    const result: TrainingResult = {
      questionId: question.id,
      wordId: question.word.id,
      correct: correct && !skipped,
      timeSpent,
      mode,
    };

    setResults(prev => [...prev, result]);

    if (correct && !skipped) {
      incrementStreak();
      setTotalXPEarned(prev => prev + xp);
      addXP(xp);
    } else {
      resetStreak();
    }

    // Save progress to backend
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wordId: question.word.id, correct: correct && !skipped, quality }),
    }).catch(() => {});

    // Advance
    questionStart.current = Date.now();
    if (currentIdx + 1 >= questions.length) {
      // Save session
      const duration = Math.round((Date.now() - sessionStart.current) / 1000);
      const correctCount = results.filter(r => r.correct).length + (correct && !skipped ? 1 : 0);
      fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setId, mode, totalWords: questions.length,
          correctWords: correctCount, duration, xpEarned: totalXPEarned + xp,
        }),
      }).catch(() => {});
      setSessionDone(true);
    } else {
      setCurrentIdx(prev => prev + 1);
    }
  }, [currentIdx, questions, mode, sessionStreak, results, totalXPEarned, setId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="font-display text-xl mb-2">Session wird vorbereitet...</div>
        <p style={{ color: 'var(--text-secondary)' }}>Intelligente Auswahl der Vokabeln</p>
      </div>
    );
  }

  if (sessionDone) {
    return (
      <SessionResults
        results={results}
        questions={questions}
        totalXP={totalXPEarned}
        duration={Math.round((Date.now() - sessionStart.current) / 1000)}
        mode={mode}
        setId={setId}
        reversed={reversed}
      />
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="font-display text-xl mb-2">Keine Vokabeln vorhanden</div>
        <button onClick={() => router.back()} className="text-sm" style={{ color: 'var(--accent-primary)' }}>Zurück</button>
      </div>
    );
  }

  const question = questions[currentIdx];
  const progress = ((currentIdx) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="text-sm hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>
          <X size={20} />
        </button>
        <div className="flex-1">
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progress}%`, background: 'var(--accent-primary)' }} />
          </div>
        </div>
        <span className="text-sm font-medium tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {currentIdx + 1}/{questions.length}
        </span>
        {sessionStreak > 1 && (
          <div className="flex items-center gap-1 text-sm font-bold" style={{ color: 'var(--warning)' }}>
            <span className="flame">🔥</span>{sessionStreak}
          </div>
        )}
      </div>

      {/* Exercise */}
      <ExerciseRouter question={question} mode={mode} onAnswer={handleAnswer} />
    </div>
  );
}

function ExerciseRouter({
  question,
  mode,
  onAnswer,
}: {
  question: TrainingQuestion;
  mode: TrainingMode;
  onAnswer: (correct: boolean, skipped?: boolean) => void;
}) {
  switch (mode) {
    case 'flashcard':
      return <FlashcardExercise question={question} onAnswer={onAnswer} />;
    case 'multipleChoice':
      return <MultipleChoiceExercise question={question} onAnswer={onAnswer} />;
    case 'wordOrder':
      return <WordOrderExercise question={question} onAnswer={onAnswer} />;
    case 'blitz':
      return <BlitzExercise question={question} onAnswer={onAnswer} />;
    case 'classic':
    case 'reverse':
    case 'typing':
    case 'fillBlank':
    case 'spelling':
      return <TypingExercise question={question} onAnswer={onAnswer} fuzzy={mode === 'typing'} />;
    case 'matching':
      return <MultipleChoiceExercise question={question} onAnswer={onAnswer} />;
    default:
      return <TypingExercise question={question} onAnswer={onAnswer} fuzzy={false} />;
  }
}
