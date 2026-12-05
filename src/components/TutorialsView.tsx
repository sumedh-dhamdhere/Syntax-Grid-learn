import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  Database,
  GitBranch,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Terminal,
} from 'lucide-react';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  LESSONS,
  PRACTICE_EXERCISES,
  type CodeBundle,
  type Lesson,
  type PracticeExercise,
} from '../data/curriculumData';
import {
  evaluateDrillAnswer,
  evaluateLessonChallenge,
  evaluateQuizAnswer,
  filterLessons,
  type ChallengeCheckResult,
  type DrillEvaluation,
  type ProgressStats,
  type QuizEvaluation,
  type TrackFilter,
} from '../utils/curriculum';
import {
  compileNodeDocument,
  compileReactDocument,
  compileTypeScriptDocument,
  simulateGitScript,
  type GitSimResult,
} from '../utils/languageRunners';
import {
  compilePlaygroundDocument,
  PLAYGROUND_MESSAGE_SOURCE,
  type ConsoleEntry,
} from '../utils/playground';
import { runPythonCode, type PythonResult } from '../utils/pythonRunner';
import { runSqlQuery, type SqlRunResult } from '../utils/sqlRunner';
import { CodeMirrorEditor, type CodeLanguage } from './CodeMirrorEditor';

interface TutorialsViewProps {
  activeLessonId: string;
  trackFilter: TrackFilter;
  completedIds: string[];
  bookmarkedLessonIds: string[];
  solvedExerciseIds: string[];
  progress: ProgressStats;
  onTrackFilterChange: (track: TrackFilter) => void;
  onSelectLesson: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onMarkComplete: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onSolveExercise: (exerciseId: string) => void;
  onOpenInPlayground: (code: CodeBundle, title?: string) => void;
  onOpenCommandSearch: () => void;
  onOpenCertificates: () => void;
}

const TRACK_TABS: { id: TrackFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'html', label: 'HTML5' },
  { id: 'css', label: 'CSS3' },
  { id: 'javascript', label: 'JS' },
  { id: 'python', label: 'Python' },
  { id: 'sql', label: 'SQL' },
  { id: 'react', label: 'React' },
  { id: 'git', label: 'Git' },
  { id: 'node', label: 'Node' },
  { id: 'typescript', label: 'TS' },
];

const EDITOR_META: Record<
  Lesson['track'],
  { filename: string; cmLang: CodeLanguage; runLabel: string; subtitle: string }
> = {
  html: {
    filename: 'index.html',
    cmLang: 'html',
    runLabel: 'Run Inline',
    subtitle: 'Edit HTML, CSS, or JS inline and preview live, or open the full three-pane playground.',
  },
  css: {
    filename: 'styles.css',
    cmLang: 'css',
    runLabel: 'Run Inline',
    subtitle: 'Edit HTML, CSS, or JS inline and preview live, or open the full three-pane playground.',
  },
  javascript: {
    filename: 'app.js',
    cmLang: 'javascript',
    runLabel: 'Run Inline',
    subtitle: 'Edit HTML, CSS, or JS inline and preview live, or open the full three-pane playground.',
  },
  python: {
    filename: 'main.py',
    cmLang: 'python',
    runLabel: 'Run Python',
    subtitle: 'In-browser Python 3 interpreter: edit functions, collections, or comprehensions and run live.',
  },
  sql: {
    filename: 'query.sql',
    cmLang: 'sql',
    runLabel: 'Run SQL',
    subtitle: 'Live SQLite WebAssembly engine pre-seeded with courses, learners, and enrollments tables.',
  },
  react: {
    filename: 'Component.tsx',
    cmLang: 'jsx',
    runLabel: 'Run JSX',
    subtitle: 'Live React JSX + useState hooks compiler running directly inside a sandboxed preview frame.',
  },
  git: {
    filename: 'workflow.sh',
    cmLang: 'shell',
    runLabel: 'Run Git Sim',
    subtitle: 'Interactive Git CLI simulator: test branching, staging, commits, merges, and logs live.',
  },
  node: {
    filename: 'server.mjs',
    cmLang: 'javascript',
    runLabel: 'Run Node',
    subtitle: 'Virtual Node.js runtime supporting node:fs/promises, node:path, node:http, and process.env.',
  },
  typescript: {
    filename: 'index.ts',
    cmLang: 'typescript',
    runLabel: 'Run TypeScript',
    subtitle: 'Live TypeScript transpiler (Sucrase) executing typed code directly in the sandbox console.',
  },
};

export function TutorialsView({
  activeLessonId,
  trackFilter,
  completedIds,
  bookmarkedLessonIds,
  solvedExerciseIds,
  progress,
  onTrackFilterChange,
  onSelectLesson,
  onToggleComplete,
  onMarkComplete,
  onToggleBookmark,
  onSolveExercise,
  onOpenInPlayground,
  onOpenCommandSearch,
  onOpenCertificates,
}: TutorialsViewProps) {
  const runnerChannelId = useId();
  const [viewMode, setViewMode] = useState<'lessons' | 'drills'>('lessons');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

const EMPTY_BUNDLE: CodeBundle = { html: '', css: '', js: '' };

  // Web track 3-file editor state
  const [exampleLang, setExampleLang] = useState<'html' | 'css' | 'js'>('html');
  const [draftCode, setDraftCode] = useState<CodeBundle>(LESSONS[0].tryItCode ?? EMPTY_BUNDLE);
  const [compiledInlineCode, setCompiledInlineCode] = useState<CodeBundle>(
    LESSONS[0].tryItCode ?? EMPTY_BUNDLE
  );

  // Single-file non-web live track editor state (python, sql, react, git, node, ts)
  const [singleCode, setSingleCode] = useState('');
  const [compiledSingleDoc, setCompiledSingleDoc] = useState<string>('');
  const [pythonResult, setPythonResult] = useState<PythonResult | null>(null);
  const [sqlResult, setSqlResult] = useState<SqlRunResult | null>(null);
  const [sqlRunning, setSqlRunning] = useState(false);
  const [gitResult, setGitResult] = useState<GitSimResult | null>(null);

  const [inlineRunNonce, setInlineRunNonce] = useState(0);
  const [inlineLogs, setInlineLogs] = useState<ConsoleEntry[]>([]);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<QuizEvaluation | null>(null);

  // Lesson Challenge verification state
  const [challengeResult, setChallengeResult] = useState<ChallengeCheckResult | null>(null);
  const [showChallengeHint, setShowChallengeHint] = useState(false);

  // Practice Drills state
  const [fillInputs, setFillInputs] = useState<Record<string, string>>({});
  const [drillResults, setDrillResults] = useState<Record<string, DrillEvaluation>>({});

  const filteredLessons = useMemo(() => {
    const base = filterLessons(LESSONS, trackFilter, searchQuery);
    if (!savedOnly) return base;
    const savedSet = new Set(bookmarkedLessonIds);
    return base.filter((l) => savedSet.has(l.id));
  }, [trackFilter, searchQuery, savedOnly, bookmarkedLessonIds]);

  const currentLesson: Lesson =
    LESSONS.find((l) => l.id === activeLessonId) ?? filteredLessons[0] ?? LESSONS[0];

  const currentIdx = LESSONS.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = currentIdx > 0 ? LESSONS[currentIdx - 1] : null;
  const nextLesson = currentIdx < LESSONS.length - 1 ? LESSONS[currentIdx + 1] : null;
  const isCompleted = completedIds.includes(currentLesson.id);
  const isBookmarked = bookmarkedLessonIds.includes(currentLesson.id);

  const executeNonWebTrack = useCallback(
    async (lesson: Lesson, source: string) => {
      setInlineLogs([]);
      if (lesson.track === 'python') {
        setPythonResult(runPythonCode(source));
        setInlineRunNonce((n) => n + 1);
      } else if (lesson.track === 'sql') {
        setSqlRunning(true);
        const res = await runSqlQuery(source);
        setSqlResult(res);
        setSqlRunning(false);
        setInlineRunNonce((n) => n + 1);
      } else if (lesson.track === 'git') {
        setGitResult(simulateGitScript(source));
        setInlineRunNonce((n) => n + 1);
      } else if (lesson.track === 'react') {
        const compiled = compileReactDocument(source, runnerChannelId);
        setCompiledSingleDoc(compiled.srcDoc);
        setInlineRunNonce((n) => n + 1);
      } else if (lesson.track === 'typescript') {
        const compiled = compileTypeScriptDocument(source, runnerChannelId);
        setCompiledSingleDoc(compiled.srcDoc);
        setInlineRunNonce((n) => n + 1);
      } else if (lesson.track === 'node') {
        const compiled = compileNodeDocument(source, runnerChannelId);
        setCompiledSingleDoc(compiled.srcDoc);
        setInlineRunNonce((n) => n + 1);
      }
    },
    [runnerChannelId]
  );

  // Reset runner & quiz state whenever active lesson changes
  useEffect(() => {
    setSelectedQuizOption(null);
    setQuizResult(null);
    setChallengeResult(null);
    setShowChallengeHint(false);
    setInlineLogs([]);
    setPythonResult(null);
    setSqlResult(null);
    setGitResult(null);
    setCompiledSingleDoc('');

    const isWebTrack =
      currentLesson.track === 'html' ||
      currentLesson.track === 'css' ||
      currentLesson.track === 'javascript';

    if (isWebTrack) {
      const bundle = currentLesson.tryItCode ?? { html: '', css: '', js: '' };
      setDraftCode(bundle);
      setCompiledInlineCode(bundle);
      setInlineRunNonce((n) => n + 1);
      setExampleLang(
        currentLesson.track === 'css'
          ? 'css'
          : currentLesson.track === 'javascript'
            ? 'js'
            : 'html'
      );
    } else {
      const initialSource = currentLesson.displayCode ?? currentLesson.tryItCode?.js ?? '';
      setSingleCode(initialSource);
      void executeNonWebTrack(currentLesson, initialSource);
    }
  }, [currentLesson, executeNonWebTrack]);

  // Listen to postMessage console output from sandboxed iframes
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const payload = event.data;
      if (
        !payload ||
        payload.source !== PLAYGROUND_MESSAGE_SOURCE ||
        payload.channelId !== runnerChannelId
      ) {
        return;
      }
      setInlineLogs((prev) => [
        ...prev.slice(-29),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          level: payload.level ?? 'log',
          message: String(payload.message ?? ''),
          timestamp: new Date().toLocaleTimeString([], {
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [runnerChannelId]);

  const inlineWebSrcDoc = useMemo(
    () =>
      compilePlaygroundDocument({
        html: compiledInlineCode.html,
        css: compiledInlineCode.css,
        js: compiledInlineCode.js,
        channelId: runnerChannelId,
      }),
    [compiledInlineCode, runnerChannelId]
  );

  const isWebTrack =
    currentLesson.track === 'html' ||
    currentLesson.track === 'css' ||
    currentLesson.track === 'javascript';

  const handleRunActiveLesson = () => {
    if (isWebTrack) {
      setInlineLogs([]);
      setCompiledInlineCode(draftCode);
      setInlineRunNonce((n) => n + 1);
    } else {
      void executeNonWebTrack(currentLesson, singleCode);
    }
  };

  const handleResetSnippet = () => {
    if (isWebTrack) {
      const bundle = currentLesson.tryItCode ?? { html: '', css: '', js: '' };
      setDraftCode(bundle);
      setCompiledInlineCode(bundle);
      setInlineLogs([]);
      setInlineRunNonce((n) => n + 1);
    } else {
      const initialSource = currentLesson.displayCode ?? currentLesson.tryItCode?.js ?? '';
      setSingleCode(initialSource);
      void executeNonWebTrack(currentLesson, initialSource);
    }
  };

  const handleVerifyChallenge = () => {
    const combinedCode = isWebTrack
      ? `${draftCode.html}\n${draftCode.css}\n${draftCode.js}`
      : singleCode;

    let outputLineCount = inlineLogs.length;
    if (currentLesson.track === 'python' && pythonResult?.ok) {
      outputLineCount = Math.max(outputLineCount, pythonResult.stdout.length);
    } else if (currentLesson.track === 'sql' && sqlResult?.ok) {
      const totalRows = sqlResult.tables.reduce((acc, t) => acc + t.values.length, 0);
      outputLineCount = Math.max(outputLineCount, totalRows > 0 ? totalRows : sqlResult.rowsModified);
    } else if (currentLesson.track === 'git' && gitResult?.ok) {
      outputLineCount = Math.max(outputLineCount, gitResult.output.length);
    }

    const verdict = evaluateLessonChallenge(currentLesson, combinedCode, outputLineCount);
    setChallengeResult(verdict);
    if (verdict.passed) {
      onMarkComplete(currentLesson.id);
    }
  };

  const handleQuizSubmit = (optionIdx: number) => {
    setSelectedQuizOption(optionIdx);
    const result = evaluateQuizAnswer(currentLesson, optionIdx);
    setQuizResult(result);
    if (result.isCorrect) {
      onMarkComplete(currentLesson.id);
    }
  };

  const handleMcqDrill = (ex: PracticeExercise, optionIdx: number) => {
    const evalRes = evaluateDrillAnswer(ex, optionIdx);
    setDrillResults((prev) => ({ ...prev, [ex.id]: evalRes }));
    if (evalRes.isCorrect) {
      onSolveExercise(ex.id);
    }
  };

  const handleFillDrill = (ex: PracticeExercise) => {
    const val = fillInputs[ex.id] ?? '';
    const evalRes = evaluateDrillAnswer(ex, val);
    setDrillResults((prev) => ({ ...prev, [ex.id]: evalRes }));
    if (evalRes.isCorrect) {
      onSolveExercise(ex.id);
    }
  };

  const visibleDrills = useMemo(() => {
    if (trackFilter === 'all') return PRACTICE_EXERCISES;
    return PRACTICE_EXERCISES.filter((d) => d.track === trackFilter);
  }, [trackFilter]);

  const editorMeta = EDITOR_META[currentLesson.track];

  return (
    <div className="mx-auto max-w-[1440px] border-x border-white/[0.08]">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr]">
        {/* Left Sidebar: 9-Track Curriculum Index */}
        <aside
          aria-label="Lesson sidebar"
          className="border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0F1218]"
        >
          <div className="lg:sticky lg:top-14 lg:max-h-[calc(100vh-3.5rem)] lg:overflow-y-auto">
            <div className="border-b border-white/[0.08] p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Curriculum
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-emerald-400 tabular-nums">
                    {progress.completedCount}/{progress.totalCount} done
                  </span>
                  <button
                    type="button"
                    onClick={onOpenCertificates}
                    aria-label="Open track certificates"
                    className="inline-flex items-center gap-1 rounded border border-white/[0.12] bg-[#0B0D11] px-2 py-1 text-[11px] font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 cursor-pointer"
                  >
                    <Award className="h-3 w-3 text-emerald-400" />
                    <span>Certs</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden bg-white/[0.07]">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>

              {/* Lessons vs Practice Drills Switcher */}
              <div
                role="tablist"
                aria-label="Tutorials section mode"
                className="mt-4 grid grid-cols-2 gap-1 rounded-md border border-white/[0.08] bg-[#0B0D11] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'lessons'}
                  onClick={() => setViewMode('lessons')}
                  className={`rounded py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'lessons'
                      ? 'bg-emerald-500 text-[#052E1C] font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  Lessons ({LESSONS.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'drills'}
                  onClick={() => setViewMode('drills')}
                  className={`rounded py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'drills'
                      ? 'bg-emerald-500 text-[#052E1C] font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  Practice Drills ({solvedExerciseIds.length}/{PRACTICE_EXERCISES.length})
                </button>
              </div>

              {/* Search Input + Command-K button + Saved Filter */}
              <div className="mt-3 flex gap-2">
                <div className="relative flex-1">
                  <label htmlFor="lesson-search" className="sr-only">
                    Search lessons
                  </label>
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="lesson-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter modules..."
                    className="w-full rounded-md border border-white/[0.1] bg-[#0B0D11] py-2 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setSavedOnly((s) => !s)}
                  aria-pressed={savedOnly}
                  aria-label="Filter saved lessons"
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    savedOnly
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/[0.1] bg-[#0B0D11] text-slate-300 hover:text-white'
                  }`}
                >
                  <Bookmark className="h-3 w-3" />
                  <span className="tabular-nums">{bookmarkedLessonIds.length}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCommandSearch}
                  aria-label="Open global quick search"
                  className="rounded-md border border-white/[0.1] bg-[#0B0D11] px-2.5 font-mono text-[11px] text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ⌘K
                </button>
              </div>

              {/* 9-Track Filter Grid */}
              <div
                role="group"
                aria-label="Filter by language"
                className="mt-3 grid grid-cols-5 gap-1 rounded-md bg-[#0B0D11] p-1 border border-white/[0.08]"
              >
                {TRACK_TABS.map((tab) => {
                  const active = trackFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        onTrackFilterChange(tab.id);
                        if (tab.id !== 'all') {
                          const firstInTrack = LESSONS.find((l) => l.track === tab.id);
                          if (firstInTrack && currentLesson.track !== tab.id) {
                            onSelectLesson(firstInTrack.id);
                          }
                        }
                      }}
                      className={`rounded py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-emerald-500 text-[#052E1C] font-semibold'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lesson List */}
            <nav aria-label="Module list" className="divide-y divide-white/[0.06]">
              {filteredLessons.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-xs text-slate-400">
                    {savedOnly
                      ? 'No saved lessons match your current filter.'
                      : `No modules match "${searchQuery}".`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSavedOnly(false);
                      onTrackFilterChange('all');
                    }}
                    className="mt-3 text-xs font-medium text-emerald-400 hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                filteredLessons.map((lesson) => {
                  const isSelected = viewMode === 'lessons' && lesson.id === currentLesson.id;
                  const done = completedIds.includes(lesson.id);
                  const saved = bookmarkedLessonIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setViewMode('lessons');
                        onSelectLesson(lesson.id);
                      }}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`flex w-full items-start justify-between gap-2 px-5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#151B24] text-slate-50'
                          : 'text-slate-300 hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-[11px] text-slate-400 tabular-nums">
                          {lesson.moduleNumber} · {lesson.track.toUpperCase()} · {lesson.readMinutes}m
                        </span>
                        <span
                          className={`mt-0.5 block truncate text-sm font-medium ${
                            isSelected ? 'text-emerald-300' : 'text-slate-200'
                          }`}
                        >
                          {lesson.title}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 shrink-0">
                        {saved && (
                          <Bookmark
                            aria-label="Bookmarked"
                            className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400"
                          />
                        )}
                        {done && (
                          <Check
                            aria-label="Completed"
                            className="h-4 w-4 text-emerald-400"
                          />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </nav>
          </div>
        </aside>

        {/* Right Main Content: Either Active Lesson OR Practice Drills */}
        {viewMode === 'drills' ? (
          <section aria-label="Practice Drills" className="bg-[#0B0D11]">
            <div className="border-b border-white/[0.08] p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-emerald-400 tabular-nums">
                    Interactive Drill Arena · {solvedExerciseIds.length} of {PRACTICE_EXERCISES.length} Solved
                  </p>
                  <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-slate-50">
                    Fill-in-the-Blank & Syntax Drills
                  </h1>
                  <p className="mt-2 max-w-[60ch] text-sm text-slate-300">
                    Test muscle memory across HTML, CSS, JavaScript, Python, SQL, React, Git, Node.js, and TypeScript.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode('lessons')}
                  className="inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#11141B] px-4 py-2 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Lesson</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {visibleDrills.map((ex, idx) => {
                const isSolved = solvedExerciseIds.includes(ex.id);
                const evaluation = drillResults[ex.id];
                return (
                  <div key={ex.id} className="p-6 sm:p-8 lg:px-10 bg-[#0B0D11]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-xs text-emerald-400 tabular-nums">
                        Drill {String(idx + 1).padStart(2, '0')} · {ex.topic} ·{' '}
                        {ex.kind === 'fill' ? 'Code Completion' : 'Multiple Choice'}
                      </span>
                      {isSolved && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Solved</span>
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 font-display text-lg font-semibold text-slate-100">
                      {ex.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-300">{ex.question}</p>

                    {ex.kind === 'fill' ? (
                      <div className="mt-4 max-w-2xl space-y-3">
                        {ex.codeTemplate && (
                          <pre className="overflow-x-auto border border-white/[0.1] bg-[#11141B] p-4 font-mono text-xs text-emerald-200">
                            <code>{ex.codeTemplate}</code>
                          </pre>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <label htmlFor={`drill-input-${ex.id}`} className="sr-only">
                            Answer for {ex.title}
                          </label>
                          <input
                            id={`drill-input-${ex.id}`}
                            type="text"
                            value={fillInputs[ex.id] ?? ''}
                            onChange={(e) =>
                              setFillInputs((prev) => ({
                                ...prev,
                                [ex.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleFillDrill(ex);
                              }
                            }}
                            placeholder="Type missing keyword or token..."
                            className="w-full sm:w-72 rounded-md border border-white/[0.14] bg-[#11141B] px-3.5 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleFillDrill(ex)}
                            className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#052E1C] hover:bg-emerald-400 whitespace-nowrap cursor-pointer"
                          >
                            Check Answer
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 grid max-w-2xl gap-2">
                        {ex.options.map((opt, oIdx) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleMcqDrill(ex, oIdx)}
                            className={`flex items-center justify-between border px-4 py-2.5 text-left font-mono text-xs transition-colors cursor-pointer ${
                              evaluation && oIdx === ex.correctIndex
                                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                                : 'border-white/[0.1] bg-[#11141B] text-slate-200 hover:border-white/[0.25]'
                            }`}
                          >
                            <span>{opt}</span>
                            {evaluation && oIdx === ex.correctIndex && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}

                    {evaluation && (
                      <div
                        role="status"
                        className={`mt-4 max-w-2xl border p-3.5 text-xs ${
                          evaluation.isCorrect
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                        }`}
                      >
                        <p className="font-semibold">
                          {evaluation.isCorrect ? 'Correct!' : 'Try again'}
                        </p>
                        <p className="mt-1 text-slate-300">{evaluation.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <article className="bg-[#0B0D11]">
            <div className="border-b border-white/[0.08] p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs font-medium text-emerald-400 tabular-nums">
                  {currentLesson.track.toUpperCase()} · Module {currentLesson.moduleNumber} ·{' '}
                  {currentLesson.readMinutes} min read
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(currentLesson.id)}
                    aria-pressed={isBookmarked}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isBookmarked
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/[0.14] bg-[#11141B] text-slate-300 hover:border-white/[0.28]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-emerald-400' : ''}`}
                    />
                    <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleComplete(currentLesson.id)}
                    className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isCompleted
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/[0.14] bg-[#11141B] text-slate-200 hover:border-white/[0.28]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>
              </div>

              <h1 className="mt-3 max-w-2xl font-display text-3xl sm:text-4xl font-bold text-slate-50">
                {currentLesson.title}
              </h1>
              <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-slate-300">
                {currentLesson.summary}
              </p>
            </div>

            {/* Core Principles & Syntax Table */}
            <div className="grid grid-cols-1 xl:grid-cols-2 border-b border-white/[0.08] divide-y xl:divide-y-0 xl:divide-x divide-white/[0.08]">
              <section className="p-6 sm:p-8 lg:p-10 bg-[#0B0D11]">
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Core Principles
                </h2>
                <ul className="mt-4 space-y-3">
                  {currentLesson.keyTakeaways.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                    >
                      <span className="mt-0.5 font-mono text-xs text-emerald-400 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="p-6 sm:p-8 lg:p-10 bg-[#11141B]">
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Key Syntax Reference
                </h2>
                <div className="mt-4 overflow-x-auto border border-white/[0.08] bg-[#0B0D11]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-slate-400">
                        <th scope="col" className="px-4 py-2.5 font-medium">
                          Token
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                          Purpose
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-medium">
                          Pattern
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {currentLesson.syntaxRows.map((row) => (
                        <tr key={row.token} className="hover:bg-white/[0.02]">
                          <th
                            scope="row"
                            className="px-4 py-3 font-mono font-medium text-emerald-300 whitespace-nowrap"
                          >
                            {row.token}
                          </th>
                          <td className="px-4 py-3 text-slate-300">{row.role}</td>
                          <td className="px-4 py-3 font-mono text-slate-400">{row.example}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* Live Interactive Lesson Runner (All 9 Tracks) */}
            <section className="border-b border-white/[0.08] p-6 sm:p-8 lg:p-10 bg-[#0F1218]">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-100">
                    Interactive Lesson Runner
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{editorMeta.subtitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetSnippet}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#11141B] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRunActiveLesson}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#052E1C] transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{editorMeta.runLabel}</span>
                  </button>
                  {isWebTrack && (
                    <button
                      type="button"
                      onClick={() => onOpenInPlayground(draftCode, currentLesson.title)}
                      className="inline-flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Open in Playground</span>
                    </button>
                  )}
                </div>
              </div>

              {isWebTrack ? (
                /* 3-File HTML/CSS/JS CodeMirror + Live Sandbox Preview */
                <div className="grid grid-cols-1 xl:grid-cols-2 border border-white/[0.1] bg-[#0B0D11] divide-y xl:divide-y-0 xl:divide-x divide-white/[0.08]">
                  <div className="flex flex-col">
                    <div
                      role="tablist"
                      aria-label="Inline lesson editor tabs"
                      className="flex items-center gap-1 border-b border-white/[0.08] px-3 py-2 bg-[#11141B]"
                    >
                      {(['html', 'css', 'js'] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          role="tab"
                          aria-selected={exampleLang === lang}
                          onClick={() => setExampleLang(lang)}
                          className={`rounded px-3 py-1 text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            exampleLang === lang
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          {lang === 'html' ? 'index.html' : lang === 'css' ? 'styles.css' : 'app.js'}
                        </button>
                      ))}
                    </div>
                    <div className="h-[290px]">
                      <CodeMirrorEditor
                        id="inline-lesson-cm"
                        ariaLabel={`Editable ${exampleLang} lesson code`}
                        language={exampleLang === 'js' ? 'javascript' : exampleLang}
                        value={draftCode[exampleLang]}
                        onChange={(val) =>
                          setDraftCode((prev) => ({ ...prev, [exampleLang]: val }))
                        }
                        onRunShortcut={handleRunActiveLesson}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141B] px-4 py-2 text-xs text-slate-300">
                      <span>Live Sandboxed Result</span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        Run #{inlineRunNonce}
                      </span>
                    </div>
                    <iframe
                      key={inlineRunNonce}
                      title="Inline lesson preview"
                      srcDoc={inlineWebSrcDoc}
                      sandbox="allow-scripts allow-modals allow-forms"
                      className="h-[220px] w-full flex-1 border-0 bg-[#0B0D11]"
                    />
                    <div className="border-t border-white/[0.08] bg-[#0D1016] px-4 py-2.5 font-mono text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                        <Terminal className="h-3 w-3 text-emerald-400" />
                        <span>Inline Console ({inlineLogs.length})</span>
                      </div>
                      {inlineLogs.length === 0 ? (
                        <p className="text-slate-500">
                          Interact with the preview above to observe console output.
                        </p>
                      ) : (
                        <div className="max-h-20 overflow-y-auto space-y-1">
                          {inlineLogs.map((entry) => (
                            <div
                              key={entry.id}
                              className={
                                entry.level === 'error'
                                  ? 'text-rose-300'
                                  : entry.level === 'warn'
                                    ? 'text-amber-300'
                                    : 'text-emerald-300'
                              }
                            >
                              {entry.message}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Non-Web Live Runner: CodeMirror + Track-Native Execution Output */
                <div className="grid grid-cols-1 xl:grid-cols-2 border border-white/[0.1] bg-[#0B0D11] divide-y xl:divide-y-0 xl:divide-x divide-white/[0.08]">
                  <div className="flex flex-col">
                    <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141B] px-4 py-2 font-mono text-xs text-slate-300">
                      <span>{editorMeta.filename}</span>
                      <span className="text-[11px] text-slate-500">Ctrl/Cmd + Enter to run</span>
                    </div>
                    <div className="h-[300px]">
                      <CodeMirrorEditor
                        id="inline-single-cm"
                        ariaLabel={`${currentLesson.track} lesson code editor`}
                        language={editorMeta.cmLang}
                        value={singleCode}
                        onChange={setSingleCode}
                        onRunShortcut={handleRunActiveLesson}
                      />
                    </div>
                    {currentLesson.track === 'sql' && (
                      <div className="border-t border-white/[0.08] bg-[#0D1016] px-4 py-2 text-[11px] font-mono text-slate-400">
                        <Database className="mr-1.5 inline h-3 w-3 text-emerald-400" />
                        Tables: <span className="text-slate-200">courses(id, title, category, hours)</span> ·{' '}
                        <span className="text-slate-200">learners(id, name, city, active, course_id)</span> ·{' '}
                        <span className="text-slate-200">enrollments(id, learner_id, course_id, score, completed_at)</span>
                      </div>
                    )}
                  </div>

                  {/* Right Output Column per Track */}
                  <div className="flex flex-col bg-[#090B0F]">
                    <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141B] px-4 py-2 text-xs text-slate-300">
                      <span>
                        {currentLesson.track === 'python'
                          ? 'Python 3 Live Terminal'
                          : currentLesson.track === 'sql'
                            ? 'SQLite WebAssembly Results'
                            : currentLesson.track === 'git'
                              ? 'Virtual Git Repository Terminal'
                              : 'Live Runtime Output'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        Run #{inlineRunNonce}
                      </span>
                    </div>

                    {currentLesson.track === 'python' && (
                      <div
                        data-testid="python-live-output"
                        className="min-h-[300px] flex-1 overflow-auto p-4 font-mono text-xs"
                      >
                        {!pythonResult ? (
                          <p className="text-slate-500">Click Run Python to execute.</p>
                        ) : pythonResult.ok ? (
                          pythonResult.stdout.length === 0 ? (
                            <p className="text-slate-400">Script finished with 0 printed lines.</p>
                          ) : (
                            <pre className="space-y-1 text-emerald-300 whitespace-pre-wrap leading-relaxed">
                              {pythonResult.stdout.join('\n')}
                            </pre>
                          )
                        ) : (
                          <p className="text-rose-300">
                            {pythonResult.line ? `Line ${pythonResult.line}: ` : ''}
                            {pythonResult.error}
                          </p>
                        )}
                      </div>
                    )}

                    {currentLesson.track === 'sql' && (
                      <div
                        data-testid="sql-live-output"
                        className="min-h-[300px] flex-1 overflow-auto p-4 text-xs"
                      >
                        {sqlRunning ? (
                          <p className="font-mono text-slate-400">Executing SQLite query...</p>
                        ) : !sqlResult ? (
                          <p className="font-mono text-slate-500">Click Run SQL to query SQLite.</p>
                        ) : !sqlResult.ok ? (
                          <p className="font-mono text-rose-300">{sqlResult.error}</p>
                        ) : sqlResult.tables.length === 0 ? (
                          <p className="font-mono text-emerald-300">
                            Query executed cleanly ({sqlResult.rowsModified} rows affected).
                          </p>
                        ) : (
                          <div className="space-y-4">
                            {sqlResult.tables.map((tbl, tIdx) => (
                              <div key={tIdx} className="overflow-x-auto border border-white/[0.1] bg-[#0B0D11]">
                                <table className="w-full border-collapse text-left font-mono text-xs">
                                  <thead>
                                    <tr className="border-b border-white/[0.1] bg-[#11141B] text-emerald-300">
                                      {tbl.columns.map((col) => (
                                        <th key={col} scope="col" className="px-3 py-2 font-semibold">
                                          {col}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-white/[0.06]">
                                    {tbl.values.map((row, rIdx) => (
                                      <tr key={rIdx} className="hover:bg-white/[0.02]">
                                        {row.map((cell, cIdx) => (
                                          <td key={cIdx} className="px-3 py-2 text-slate-200 tabular-nums">
                                            {cell === null ? 'NULL' : String(cell)}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {currentLesson.track === 'git' && (
                      <div
                        data-testid="git-live-output"
                        className="min-h-[300px] flex-1 overflow-auto p-4 font-mono text-xs space-y-4"
                      >
                        {!gitResult ? (
                          <p className="text-slate-500">Click Run Git Sim to simulate commands.</p>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.08] pb-3 text-[11px] text-slate-300">
                              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                                <GitBranch className="h-3.5 w-3.5" />
                                <span>HEAD: {gitResult.currentBranch}</span>
                              </span>
                              <span className="text-slate-400">
                                Branches: {gitResult.branches.join(', ')}
                              </span>
                            </div>
                            <pre className="whitespace-pre-wrap leading-relaxed text-slate-200">
                              {gitResult.output.join('\n')}
                            </pre>
                          </>
                        )}
                      </div>
                    )}

                    {(currentLesson.track === 'react' ||
                      currentLesson.track === 'typescript' ||
                      currentLesson.track === 'node') && (
                      <div className="flex flex-1 flex-col">
                        <iframe
                          key={inlineRunNonce}
                          title={`${currentLesson.track} live preview`}
                          srcDoc={compiledSingleDoc}
                          sandbox="allow-scripts allow-modals allow-forms"
                          className="h-[220px] w-full flex-1 border-0 bg-[#0B0D11]"
                        />
                        <div className="border-t border-white/[0.08] bg-[#0D1016] px-4 py-2 font-mono text-[11px]">
                          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                            <Terminal className="h-3 w-3 text-emerald-400" />
                            <span>Runtime Console ({inlineLogs.length})</span>
                          </div>
                          {inlineLogs.length > 0 && (
                            <div className="max-h-20 overflow-y-auto space-y-1">
                              {inlineLogs.map((entry) => (
                                <div
                                  key={entry.id}
                                  className={
                                    entry.level === 'error' ? 'text-rose-300' : 'text-emerald-300'
                                  }
                                >
                                  {entry.message}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Automated Coding Challenge Bar */}
              {currentLesson.challenge && (
                <div className="mt-4 border border-white/[0.1] bg-[#11141B] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-emerald-400">Coding Challenge</p>
                      <p className="mt-1 text-sm text-slate-200">{currentLesson.challenge.prompt}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowChallengeHint((h) => !h)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B0D11] px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>{showChallengeHint ? 'Hide Hint' : 'Hint'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleVerifyChallenge}
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-[#052E1C] hover:bg-emerald-400 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{currentLesson.challenge.checkLabel}</span>
                      </button>
                    </div>
                  </div>
                  {showChallengeHint && (
                    <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-xs text-slate-400">
                      Hint: {currentLesson.challenge.hint}
                    </p>
                  )}
                  {challengeResult && (
                    <div
                      role="status"
                      className={`mt-3 border px-3.5 py-2 text-xs ${
                        challengeResult.passed
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                      }`}
                    >
                      {challengeResult.message}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Knowledge Check Quiz */}
            <section className="border-b border-white/[0.08] p-6 sm:p-8 lg:p-10 bg-[#0B0D11]">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-emerald-400">Knowledge Check</p>
                <h2 className="mt-1 font-display text-lg font-semibold text-slate-100">
                  {currentLesson.quiz.question}
                </h2>

                <div className="mt-4 grid gap-2.5" role="radiogroup" aria-label="Quiz options">
                  {currentLesson.quiz.options.map((option, idx) => {
                    const isPicked = selectedQuizOption === idx;
                    const isCorrectOption = idx === currentLesson.quiz.correctIndex;

                    let stateClass =
                      'border-white/[0.1] bg-[#11141B] text-slate-200 hover:border-white/[0.24]';
                    if (quizResult) {
                      if (isCorrectOption) {
                        stateClass = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                      } else if (isPicked && !quizResult.isCorrect) {
                        stateClass = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        onClick={() => handleQuizSubmit(idx)}
                        className={`flex items-center justify-between gap-3 border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${stateClass}`}
                      >
                        <span className="font-mono text-xs sm:text-sm">{option}</span>
                        {quizResult && isCorrectOption && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 shrink-0">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Correct</span>
                          </span>
                        )}
                        {quizResult && isPicked && !quizResult.isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 shrink-0">
                            <AlertCircle className="h-4 w-4" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizResult && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`mt-4 border p-4 text-sm ${
                      quizResult.isCorrect
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                    }`}
                  >
                    <p className="font-semibold">
                      {quizResult.isCorrect
                        ? 'Correct — Module marked complete.'
                        : 'Not quite — Review the explanation below.'}
                    </p>
                    <p className="mt-1 text-slate-200">{quizResult.explanation}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Sequential Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 sm:px-8 lg:px-10 bg-[#11141B]">
              <div>
                {prevLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(prevLesson.id)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>
                      {prevLesson.moduleNumber}. {prevLesson.title}
                    </span>
                  </button>
                )}
              </div>
              <div>
                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(nextLesson.id)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    <span>
                      Next: {nextLesson.moduleNumber}. {nextLesson.title}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
