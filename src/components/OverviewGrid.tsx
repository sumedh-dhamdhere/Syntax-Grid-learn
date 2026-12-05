import { ArrowRight, Award, Code2, Play, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  LESSONS,
  PRACTICE_EXERCISES,
  REFERENCE_ENTRIES,
  TRACK_METADATA,
  type CodeBundle,
  type TrackId,
} from '../data/curriculumData';
import type { ProgressStats } from '../utils/curriculum';
import { compilePlaygroundDocument } from '../utils/playground';
import type { PageView } from './TopNav';

interface OverviewGridProps {
  progress: ProgressStats;
  solvedExerciseCount: number;
  lastLessonId: string;
  bookmarkedCount: number;
  onNavigate: (view: PageView) => void;
  onSelectTrack: (track: TrackId) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenInPlayground: (code: CodeBundle, title?: string) => void;
  onOpenCommandSearch: () => void;
  onOpenCertificates: () => void;
}

const HERO_SNIPPET: CodeBundle = {
  html: `<section class="inspector">
  <div class="bar">
    <span class="title">CSS Grid Track Inspector</span>
    <div class="controls">
      <button type="button" data-cols="2" class="active">2 Columns</button>
      <button type="button" data-cols="3">3 Columns</button>
    </div>
  </div>
  <div id="gridStage" class="stage">
    <div class="tile"><span>01</span>Semantic DOM</div>
    <div class="tile"><span>02</span>Fluid Tracks</div>
    <div class="tile"><span>03</span>Live Runtime</div>
  </div>
  <p id="tokenReadout" class="readout">--grid-columns: 2 · gap: 1px</p>
</section>`,
  css: `body {
  margin: 0;
  padding: 20px;
  background: #0b0d11;
  color: #f1f5f9;
  font-family: system-ui, -apple-system, sans-serif;
}
.inspector {
  border: 1px solid rgba(255,255,255,0.12);
  background: #11141b;
}
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.title { font-size: 13px; font-weight: 600; }
.controls { display: flex; gap: 6px; }
button {
  background: #161b24;
  color: #cbd5e1;
  border: 1px solid rgba(255,255,255,0.12);
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
button.active {
  background: #10b981;
  color: #052e1c;
  border-color: #10b981;
  font-weight: 600;
}
.stage {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: rgba(255,255,255,0.08);
  border-bottom: 1px solid rgba(255,255,255,0.08);
}
.tile {
  background: #0d1016;
  padding: 18px 16px;
  font-size: 13px;
  font-weight: 500;
}
.tile span {
  display: block;
  font-family: monospace;
  font-size: 11px;
  color: #34d399;
  margin-bottom: 4px;
}
.readout {
  margin: 0;
  padding: 10px 16px;
  font-family: monospace;
  font-size: 12px;
  color: #94a3b8;
}`,
  js: `const stage = document.getElementById('gridStage');
const readout = document.getElementById('tokenReadout');
const buttons = document.querySelectorAll('button[data-cols]');

buttons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cols = btn.dataset.cols;
    stage.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    readout.textContent = '--grid-columns: ' + cols + ' · gap: 1px';
    buttons.forEach((b) => b.classList.toggle('active', b === btn));
  });
});`,
};

const DIRECTORY_FILTERS: { id: TrackId | 'all'; label: string }[] = [
  { id: 'all', label: 'Featured' },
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

export function OverviewGrid({
  progress,
  solvedExerciseCount,
  lastLessonId,
  bookmarkedCount,
  onNavigate,
  onSelectTrack,
  onSelectLesson,
  onOpenInPlayground,
  onOpenCommandSearch,
  onOpenCertificates,
}: OverviewGridProps) {
  const [heroTab, setHeroTab] = useState<'preview' | 'html' | 'css' | 'js'>('preview');
  const [directoryTrack, setDirectoryTrack] = useState<TrackId | 'all'>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const resumeLesson = useMemo(
    () => LESSONS.find((l) => l.id === lastLessonId) ?? LESSONS[0],
    [lastLessonId]
  );

  const heroSrcDoc = useMemo(
    () =>
      compilePlaygroundDocument({
        html: HERO_SNIPPET.html,
        css: HERO_SNIPPET.css,
        js: HERO_SNIPPET.js,
        channelId: 'hero-preview',
      }),
    []
  );

  const directoryLessons = useMemo(() => {
    if (directoryTrack === 'all') return LESSONS.slice(0, 8);
    return LESSONS.filter((l) => l.track === directoryTrack).slice(0, 8);
  }, [directoryTrack]);

  const flagshipTracks = TRACK_METADATA.slice(0, 3);
  const extendedTracks = TRACK_METADATA.slice(3);

  return (
    <div className="mx-auto max-w-[1440px] border-x border-white/[0.08]">
      {/* Row 1: Asymmetric Architectural Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.18fr_1fr] border-b border-white/[0.08]">
        <div className="bg-[#0B0D11] bg-architectural-grid p-6 sm:p-10 lg:p-14 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/[0.08]">
          <div>
            <p className="font-mono text-xs font-medium tracking-[0.04em] text-emerald-400">
              HTML5 · CSS3 · JavaScript · Python · SQL · React · TypeScript
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-4xl sm:text-5xl lg:text-[52px] font-bold leading-[1.06] tracking-[-0.02em] text-slate-50">
              Master software engineering inside a living grid.
            </h1>
            <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-300">
              Structured technical references, instant in-browser Python, SQLite, React, and TypeScript
              execution, interactive coding drills, and a multi-pane engineering sandbox.
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectLesson(resumeLesson.id)}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#052E1C] transition-colors duration-150 hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <span>
                {progress.completedCount > 0 ? `Continue: ${resumeLesson.title}` : 'Start Curriculum'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenInPlayground(HERO_SNIPPET, 'CSS Grid Track Inspector')}
              className="inline-flex items-center gap-2 rounded-md border border-white/[0.14] bg-[#11141B] px-5 py-2.5 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-white/[0.28] hover:bg-[#161A23] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="h-4 w-4 text-emerald-400" />
              <span>Open Sandbox</span>
            </button>
            <button
              type="button"
              onClick={onOpenCertificates}
              className="inline-flex items-center gap-2 rounded-md border border-white/[0.1] bg-[#0D1016] px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/[0.24] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="h-4 w-4 text-emerald-400" />
              <span>Certificates</span>
            </button>
            <button
              type="button"
              onClick={onOpenCommandSearch}
              aria-label="Search curriculum"
              className="inline-flex items-center gap-2 rounded-md border border-white/[0.1] bg-[#0D1016] px-3.5 py-2.5 font-mono text-xs font-medium text-slate-300 transition-colors hover:border-white/[0.24] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span>⌘K</span>
            </button>
          </div>
        </div>

        {/* Right Hero Cell: Live Interactive Preview / Line-Numbered Code Switcher */}
        <div className="bg-[#11141B] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-4 py-3">
            <div className="flex items-center gap-1" role="tablist" aria-label="Hero snippet mode">
              {(['preview', 'html', 'css', 'js'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={heroTab === tab}
                  onClick={() => setHeroTab(tab)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    heroTab === tab
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab === 'preview' ? 'Live Result' : tab.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenInPlayground(HERO_SNIPPET, 'CSS Grid Track Inspector')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Edit in Sandbox</span>
            </button>
          </div>

          <div className="min-h-[300px] flex-1 bg-[#0D1016]">
            {heroTab === 'preview' ? (
              <iframe
                title="Interactive Hero Grid Preview"
                srcDoc={heroSrcDoc}
                sandbox="allow-scripts"
                className="h-full min-h-[300px] w-full border-0 bg-[#0B0D11]"
              />
            ) : (
              <div className="h-full max-h-[320px] overflow-auto p-4 font-mono text-xs leading-relaxed">
                {HERO_SNIPPET[heroTab].split('\n').map((line, idx) => (
                  <div key={idx} className="grid grid-cols-[2.25rem_1fr] gap-3">
                    <span className="select-none text-right text-slate-600 tabular-nums">
                      {idx + 1}
                    </span>
                    <code className="whitespace-pre text-slate-200">{line || ' '}</code>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Row 2: 4-Column Structural Metrics Strip */}
      <section
        aria-label="Curriculum overview metrics"
        className="grid grid-cols-2 lg:grid-cols-4 border-b border-white/[0.08] divide-y lg:divide-y-0 divide-x divide-white/[0.08] bg-[#0F1218]"
      >
        <div className="p-6">
          <p className="text-xs text-slate-400">Learning Tracks</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
            0{TRACK_METADATA.length} Tracks · {LESSONS.length} Modules
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-slate-400">Syntax Index & Bookmarks</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
            {REFERENCE_ENTRIES.length} Specs · {bookmarkedCount} Saved
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-slate-400">Lesson Progress</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-400 tabular-nums">
            {progress.completedCount} / {progress.totalCount} ({progress.percentage}%)
          </p>
        </div>
        <div className="p-6">
          <p className="text-xs text-slate-400">Practice Drills</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-100 tabular-nums">
            {solvedExerciseCount} / {PRACTICE_EXERCISES.length} Solved
          </p>
        </div>
      </section>

      {/* Row 3: 3-Column Core Tracks with Architectural Visuals + 6-Track Extended Matrix */}
      <section aria-labelledby="tracks-heading" className="border-b border-white/[0.08]">
        <div className="flex flex-col gap-2 border-b border-white/[0.08] px-6 py-6 sm:flex-row sm:items-end sm:justify-between lg:px-10">
          <div>
            <p className="font-mono text-xs font-medium text-emerald-400">Engineering Tracks</p>
            <h2 id="tracks-heading" className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Structured mastery across nine core technologies
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('references')}
            className="text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Browse full reference index
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
          {flagshipTracks.map((track, idx) => {
            const trackStats = progress.byTrack[track.id];
            const trackPct = trackStats.total
              ? Math.round((trackStats.completed / trackStats.total) * 100)
              : 0;
            const imageFailed = failedImages[track.id];
            return (
              <article key={track.id} className="flex flex-col bg-[#0B0D11]">
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/[0.08] bg-[#11141B]">
                  {track.imagePath && !imageFailed ? (
                    <img
                      src={track.imagePath}
                      alt={track.imageAlt ?? track.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [track.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-architectural-grid p-6 text-center">
                      <span className="font-mono text-sm text-slate-400">{track.name}</span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D11]/90 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-3 left-5 font-mono text-xs font-medium text-slate-300 tabular-nums">
                    Track 0{idx + 1} · {track.estimatedTime} · {trackStats.completed}/{trackStats.total} done
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 lg:p-8">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-100">
                      {track.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {track.overview}
                    </p>
                  </div>

                  <div className="mt-6">
                    <div className="h-[2px] w-full bg-white/[0.06] mb-4">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${trackPct}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectTrack(track.id)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      <span>Explore {track.shortLabel} Modules</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Extended 6 Tracks Grid (Python, SQL, React, Git, Node.js, TypeScript) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.08]">
          {extendedTracks.map((track, idx) => {
            const trackStats = progress.byTrack[track.id];
            const trackPct = trackStats.total
              ? Math.round((trackStats.completed / trackStats.total) * 100)
              : 0;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                className="flex flex-col justify-between bg-[#0F1218] p-6 text-left transition-colors hover:bg-[#141922] cursor-pointer"
              >
                <div>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Track 0{idx + 4} · {track.category} · {trackStats.completed}/{trackStats.total} done
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-100">
                    {track.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {track.overview}
                  </p>
                </div>
                <div className="mt-5 w-full">
                  <div className="h-[2px] w-full bg-white/[0.06] mb-3">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${trackPct}%` }}
                    />
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <span>Open {track.shortLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Row 4: Interactive Track-Filtered Module Quick-Launch Directory */}
      <section className="p-6 lg:p-10 bg-[#0B0D11]">
        <div className="flex flex-col gap-4 mb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-medium text-emerald-400">Module Directory</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-100">
              Jump straight to any module
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter directory by language"
              className="flex flex-wrap items-center gap-1 rounded-md border border-white/[0.08] bg-[#11141B] p-1"
            >
              {DIRECTORY_FILTERS.map((tab) => {
                const active = directoryTrack === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDirectoryTrack(tab.id)}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

            <button
              type="button"
              onClick={() => onNavigate('tutorials')}
              className="text-xs font-medium text-slate-300 hover:text-emerald-400 whitespace-nowrap cursor-pointer"
            >
              View all {LESSONS.length} tutorials
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.08] border border-white/[0.08]">
          {directoryLessons.map((lesson) => (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onSelectLesson(lesson.id)}
              className="flex flex-col items-start justify-between bg-[#11141B] p-4 text-left transition-colors duration-150 hover:bg-[#161B24] cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-400"
            >
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {lesson.moduleNumber} · {lesson.track.toUpperCase()} · {lesson.readMinutes} min
              </span>
              <span className="mt-2 font-display text-sm font-semibold text-slate-100">
                {lesson.title}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
