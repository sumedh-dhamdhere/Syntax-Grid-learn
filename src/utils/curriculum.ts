import type { Lesson, PracticeExercise, ReferenceEntry, TrackId } from '../data/curriculumData';

export type TrackFilter = 'all' | TrackId;

export interface ProgressStats {
  completedCount: number;
  totalCount: number;
  percentage: number;
  byTrack: Record<TrackId, { completed: number; total: number }>;
}

export interface QuizEvaluation {
  isCorrect: boolean;
  selectedIndex: number;
  correctIndex: number;
  explanation: string;
}

export interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  kind: 'track' | 'lesson' | 'reference';
  track?: TrackId;
  lessonId?: string;
}

export function filterLessons(
  lessons: Lesson[],
  trackFilter: TrackFilter,
  query: string
): Lesson[] {
  const normalized = query.trim().toLowerCase();
  return lessons.filter((lesson) => {
    const matchesTrack = trackFilter === 'all' || lesson.track === trackFilter;
    if (!matchesTrack) return false;
    if (!normalized) return true;
    return (
      lesson.title.toLowerCase().includes(normalized) ||
      lesson.summary.toLowerCase().includes(normalized) ||
      lesson.keyTakeaways.some((k) => k.toLowerCase().includes(normalized)) ||
      lesson.syntaxRows.some((r) => r.token.toLowerCase().includes(normalized))
    );
  });
}

export function filterReferences(
  entries: ReferenceEntry[],
  trackFilter: TrackFilter,
  query: string
): ReferenceEntry[] {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    const matchesTrack = trackFilter === 'all' || entry.track === trackFilter;
    if (!matchesTrack) return false;
    if (!normalized) return true;
    return (
      entry.symbol.toLowerCase().includes(normalized) ||
      entry.category.toLowerCase().includes(normalized) ||
      entry.summary.toLowerCase().includes(normalized) ||
      entry.syntax.toLowerCase().includes(normalized)
    );
  });
}

export function evaluateQuizAnswer(
  lesson: Lesson,
  selectedIndex: number
): QuizEvaluation {
  return {
    isCorrect: selectedIndex === lesson.quiz.correctIndex,
    selectedIndex,
    correctIndex: lesson.quiz.correctIndex,
    explanation: lesson.quiz.explanation,
  };
}

export function evaluatePracticeExercise(
  exercise: PracticeExercise,
  selectedIndex: number
): QuizEvaluation {
  return {
    isCorrect: selectedIndex === exercise.correctIndex,
    selectedIndex,
    correctIndex: exercise.correctIndex,
    explanation: exercise.explanation,
  };
}

export interface DrillEvaluation {
  isCorrect: boolean;
  explanation: string;
}

export function evaluateDrillAnswer(
  exercise: PracticeExercise,
  input: number | string
): DrillEvaluation {
  if (exercise.kind === 'fill') {
    const normalized = String(input).trim();
    const accepted = exercise.acceptedAnswers ?? [];
    const matched = accepted.some((ans) => ans.trim() === normalized);
    return {
      isCorrect: matched,
      explanation: exercise.explanation,
    };
  }
  return {
    isCorrect: Number(input) === exercise.correctIndex,
    explanation: exercise.explanation,
  };
}

export interface ChallengeCheckResult {
  passed: boolean;
  message: string;
  missingPatterns: string[];
}

export function evaluateLessonChallenge(
  lesson: Lesson,
  combinedCode: string,
  outputLineCount = 0
): ChallengeCheckResult {
  if (!lesson.challenge) {
    return {
      passed: true,
      message: 'Module verified.',
      missingPatterns: [],
    };
  }
  const missing = lesson.challenge.requiredPatterns.filter(
    (pat) => !combinedCode.includes(pat)
  );
  const needsOutput =
    typeof lesson.challenge.minOutputLines === 'number' &&
    outputLineCount < lesson.challenge.minOutputLines;

  if (missing.length > 0) {
    return {
      passed: false,
      message: `Missing required syntax: ${missing.join(', ')}`,
      missingPatterns: missing,
    };
  }
  if (needsOutput) {
    return {
      passed: false,
      message: 'Run your code first so we can verify live output.',
      missingPatterns: [],
    };
  }
  return {
    passed: true,
    message: 'Challenge passed! All required patterns and outputs verified.',
    missingPatterns: [],
  };
}

export function calculateTrackProgress(
  lessons: Lesson[],
  completedIds: string[]
): ProgressStats {
  const completedSet = new Set(completedIds);
  const byTrack: Record<TrackId, { completed: number; total: number }> = {
    html: { completed: 0, total: 0 },
    css: { completed: 0, total: 0 },
    javascript: { completed: 0, total: 0 },
    python: { completed: 0, total: 0 },
    sql: { completed: 0, total: 0 },
    react: { completed: 0, total: 0 },
    git: { completed: 0, total: 0 },
    node: { completed: 0, total: 0 },
    typescript: { completed: 0, total: 0 },
  };

  let completedCount = 0;
  for (const lesson of lessons) {
    byTrack[lesson.track].total += 1;
    if (completedSet.has(lesson.id)) {
      byTrack[lesson.track].completed += 1;
      completedCount += 1;
    }
  }

  const totalCount = lessons.length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return {
    completedCount,
    totalCount,
    percentage,
    byTrack,
  };
}

export function convertPxToRem(px: number, rootSize = 16): string {
  if (!Number.isFinite(px) || rootSize <= 0) return '0rem';
  const rem = Math.round((px / rootSize) * 1000) / 1000;
  return `${rem}rem`;
}

export function convertTextCase(
  text: string,
  mode: 'upper' | 'lower' | 'title'
): string {
  if (mode === 'upper') return text.toUpperCase();
  if (mode === 'lower') return text.toLowerCase();
  return text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}
