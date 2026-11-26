// src/lib/training-generator.ts
import { Word, TrainingMode, TrainingQuestion } from '@/types';

/** Fisher-Yates shuffle (unbiased, unlike sort(() => Math.random() - 0.5)) */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getDistractors(word: Word, allWords: Word[], count = 3): string[] {
  const others = shuffle(
    allWords.filter((w) => w.id !== word.id && w.translation !== word.translation)
  );

  const translations = Array.from(new Set(others.map((w) => w.translation))).slice(0, count);
  while (translations.length < count) {
    translations.push(`Option ${translations.length + 1}`);
  }
  return translations;
}

function createFillBlank(sentence: string, word: string): string {
  const regex = new RegExp(`\\b${word}\\b`, 'gi');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '___');
  }
  return `${sentence.split(' ').slice(0, 3).join(' ')} ___ ${sentence.split(' ').slice(3).join(' ')}`;
}

/**
 * @param reversed if true, the direction is flipped: the translation is shown and the
 *   original word is asked for. Has no effect on fillBlank and wordOrder (their
 *   sentences are always in the original language).
 */
/** Flipped direction (translation -> word) for all modes where that makes sense. */
function generateReversedQuestion(
  word: Word,
  mode: TrainingMode,
  allWords: Word[]
): TrainingQuestion | null {
  const id = `${word.id}-${mode}-rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const base = { id, type: mode, word };

  switch (mode) {
    case 'classic':
    case 'typing':
    case 'flashcard':
      return { ...base, prompt: word.translation, answer: word.word };

    case 'reverse': // "Umgekehrt" flipped back = word -> translation
      return { ...base, prompt: word.word, answer: word.translation };

    case 'multipleChoice': {
      const others = shuffle(
        allWords.filter((w) => w.id !== word.id && w.word !== word.word)
      );
      const distractors = Array.from(new Set(others.map((w) => w.word))).slice(0, 3);
      while (distractors.length < 3) distractors.push(`Option ${distractors.length + 1}`);
      return {
        ...base,
        prompt: word.translation,
        answer: word.word,
        options: shuffle([word.word, ...distractors]),
      };
    }

    case 'matching': {
      const others = shuffle(allWords.filter((w) => w.id !== word.id)).slice(0, 3);
      return {
        ...base,
        prompt: word.translation,
        answer: word.word,
        options: shuffle([word, ...others].map((w) => w.word)),
      };
    }

    case 'blitz':
      return { ...base, prompt: word.translation, answer: word.word, timeLimit: 5 };

    case 'spelling':
      return {
        ...base,
        prompt: `Schreibe die Übersetzung von "${word.word}" (beginnt mit: ${word.translation[0]})`,
        answer: word.translation,
      };

    default:
      return null; // fillBlank, wordOrder: unchanged
  }
}

export function generateQuestion(
  word: Word,
  mode: TrainingMode,
  allWords: Word[],
  reversed = false
): TrainingQuestion {
  if (reversed) {
    const q = generateReversedQuestion(word, mode, allWords);
    if (q) return q;
  }
  const id = `${word.id}-${mode}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  switch (mode) {
    case 'classic':
      return {
        id, type: mode, word,
        prompt: word.word,
        answer: word.translation,
      };

    case 'reverse':
      return {
        id, type: mode, word,
        prompt: word.translation,
        answer: word.word,
      };

    case 'multipleChoice': {
      const distractors = getDistractors(word, allWords);
      const options = shuffle([word.translation, ...distractors]);
      return {
        id, type: mode, word,
        prompt: word.word,
        answer: word.translation,
        options,
      };
    }

    case 'fillBlank': {
      const sentence = word.example
        ? createFillBlank(word.example, word.word)
        : `The word for "${word.translation}" in this language is ___.`;
      return {
        id, type: mode, word,
        prompt: sentence,
        answer: word.word,
        blankedSentence: sentence,
      };
    }

    case 'typing':
      return {
        id, type: mode, word,
        prompt: word.word,
        answer: word.translation,
      };

    case 'flashcard':
      return {
        id, type: mode, word,
        prompt: word.word,
        answer: word.translation,
      };

    case 'wordOrder': {
      const sentence = word.example || `This is the word ${word.word} meaning ${word.translation}`;
      const words = sentence.split(' ');
      return {
        id, type: mode, word,
        prompt: word.translation,
        answer: sentence,
        shuffledWords: shuffle(words),
      };
    }

    case 'blitz':
      return {
        id, type: mode, word,
        prompt: word.word,
        answer: word.translation,
        timeLimit: 5,
      };

    case 'matching': {
      const others = shuffle(allWords.filter((w) => w.id !== word.id)).slice(0, 3);
      const allPairs = [word, ...others];
      return {
        id, type: mode, word,
        prompt: 'Match words to their translations',
        answer: word.translation,
        options: shuffle(allPairs.map((w) => w.translation)),
      };
    }

    case 'spelling': {
      const hint = word.word.charAt(0) + word.word.slice(1).replace(/[a-zA-Z]/g, '_');
      return {
        id, type: mode, word,
        prompt: `Spell the word for "${word.translation}" (starts with: ${word.word[0]})`,
        answer: word.word,
      };
    }

    default:
      return {
        id, type: 'classic', word,
        prompt: word.word,
        answer: word.translation,
      };
  }
}

/**
 * Priority score for picking words. Higher = more likely to be chosen.
 * Combines learning need (new / overdue / low mastery) with random noise,
 * so the selection varies from session to session instead of always
 * returning the same words.
 */
function priorityScore(word: Word): number {
  const p = word.progress;
  const noise = Math.random() * 1.5;
  if (!p) return 2 + noise; // never practiced

  const mastery = p.masteryLevel ?? 0;
  const overdue = p.nextReview && new Date(p.nextReview).getTime() <= Date.now() ? 1.5 : 0;
  const lowMastery = (5 - mastery) / 5;
  const recentlyPracticed =
    p.lastReviewed && Date.now() - new Date(p.lastReviewed).getTime() < 60 * 60 * 1000 ? 1.5 : 0;

  return overdue + lowMastery + noise - recentlyPracticed;
}

/**
 * @param count number of words, or 'all' / any number >= words.length to practice every word
 */
export function generateSession(
  words: Word[],
  mode: TrainingMode,
  count: number | 'all' = 10,
  reversed = false
): TrainingQuestion[] {
  if (words.length === 0) return [];

  const limit = count === 'all' ? words.length : Math.max(1, Math.min(count, words.length));

  const selected =
    limit >= words.length
      ? words
      : [...words]
          .map((w) => ({ w, score: priorityScore(w) }))
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((x) => x.w);

  return shuffle(selected).map((word) => generateQuestion(word, mode, words, reversed));
}

/** Fuzzy match: levenshtein distance */
export function fuzzyMatch(input: string, answer: string, threshold = 0.8): boolean {
  const a = input.trim().toLowerCase();
  const b = answer.trim().toLowerCase();
  if (a === b) return true;

  const dist = levenshteinDistance(a, b);
  const maxLen = Math.max(a.length, b.length);
  const similarity = 1 - dist / maxLen;
  return similarity >= threshold;
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}
