import { useEffect, useMemo, useState } from 'react';
import { CommandSearchModal } from './components/CommandSearchModal';
import { Footer } from './components/Footer';
import { OverviewGrid } from './components/OverviewGrid';
import { PlaygroundView } from './components/PlaygroundView';
import { ReferencesView } from './components/ReferencesView';
import { TopNav, type PageView } from './components/TopNav';
import { TrackCertificateModal } from './components/TrackCertificateModal';
import { TutorialsView } from './components/TutorialsView';
import { LESSONS, type CodeBundle, type TrackId } from './data/curriculumData';
import { calculateTrackProgress, type TrackFilter } from './utils/curriculum';
import { PLAYGROUND_PRESETS } from './utils/playground';
import { decodePlaygroundShare } from './utils/urlShare';

const STORAGE_KEY_COMPLETED = 'w3studio_completed_lessons_v1';
const STORAGE_KEY_EXERCISES = 'w3studio_solved_exercises_v1';
const STORAGE_KEY_EDITOR = 'w3studio_editor_code_v1';
const STORAGE_KEY_CERT_NAME = 'w3studio_cert_name_v1';
const STORAGE_KEY_BOOKMARK_LESSONS = 'w3studio_bookmarked_lessons_v1';
const STORAGE_KEY_BOOKMARK_REFS = 'w3studio_bookmarked_refs_v1';
const STORAGE_KEY_LAST_LESSON = 'w3studio_last_lesson_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const initialShared = useMemo(
    () => (typeof window !== 'undefined' ? decodePlaygroundShare(window.location.hash) : null),
    []
  );

  const [activeView, setActiveView] = useState<PageView>(() =>
    initialShared ? 'playground' : 'overview'
  );
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    const savedId = readStorage<string>(STORAGE_KEY_LAST_LESSON, LESSONS[0].id);
    return LESSONS.some((l) => l.id === savedId) ? savedId : LESSONS[0].id;
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [certTrack, setCertTrack] = useState<TrackId | 'all'>('all');

  const [playgroundCode, setPlaygroundCode] = useState<CodeBundle>(() =>
    initialShared ? initialShared.code : readStorage<CodeBundle>(STORAGE_KEY_EDITOR, PLAYGROUND_PRESETS[0].code)
  );
  const [playgroundTitle, setPlaygroundTitle] = useState<string>(() =>
    initialShared ? initialShared.title : PLAYGROUND_PRESETS[0].title
  );

  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEY_COMPLETED, [])
  );
  const [solvedExercises, setSolvedExercises] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEY_EXERCISES, [])
  );
  const [bookmarkedLessonIds, setBookmarkedLessonIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEY_BOOKMARK_LESSONS, [])
  );
  const [bookmarkedRefIds, setBookmarkedRefIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEY_BOOKMARK_REFS, [])
  );
  const [certName, setCertName] = useState<string>(() =>
    readStorage<string>(STORAGE_KEY_CERT_NAME, '')
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(completedIds));
    } catch {
      // ignore storage errors
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EXERCISES, JSON.stringify(solvedExercises));
    } catch {
      // ignore storage errors
    }
  }, [solvedExercises]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKMARK_LESSONS, JSON.stringify(bookmarkedLessonIds));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedLessonIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKMARK_REFS, JSON.stringify(bookmarkedRefIds));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedRefIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LAST_LESSON, JSON.stringify(activeLessonId));
    } catch {
      // ignore storage errors
    }
  }, [activeLessonId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EDITOR, JSON.stringify(playgroundCode));
    } catch {
      // ignore storage errors
    }
  }, [playgroundCode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CERT_NAME, JSON.stringify(certName));
    } catch {
      // ignore storage errors
    }
  }, [certName]);

  // Listen to URL hash changes for shared #pg= playgrounds
  useEffect(() => {
    const onHashChange = () => {
      const shared = decodePlaygroundShare(window.location.hash);
      if (shared) {
        setPlaygroundCode(shared.code);
        setPlaygroundTitle(shared.title);
        setActiveView('playground');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd/Ctrl + K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const progress = useMemo(
    () => calculateTrackProgress(LESSONS, completedIds),
    [completedIds]
  );

  const handleNavigate = (view: PageView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTrack = (track: TrackId) => {
    setTrackFilter(track);
    const firstInTrack = LESSONS.find((l) => l.track === track);
    if (firstInTrack) {
      setActiveLessonId(firstInTrack.id);
    }
    handleNavigate('tutorials');
  };

  const handleSelectLesson = (lessonId: string) => {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (lesson) {
      setTrackFilter('all');
      setActiveLessonId(lesson.id);
    }
    handleNavigate('tutorials');
  };

  const handleOpenInPlayground = (code: CodeBundle, title = 'Custom Sandbox') => {
    setPlaygroundCode(code);
    setPlaygroundTitle(title);
    handleNavigate('playground');
  };

  const handleToggleComplete = (lessonId: string) => {
    setCompletedIds((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId]
    );
  };

  const handleMarkComplete = (lessonId: string) => {
    setCompletedIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  };

  const handleToggleBookmarkLesson = (lessonId: string) => {
    setBookmarkedLessonIds((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId]
    );
  };

  const handleToggleBookmarkRef = (refId: string) => {
    setBookmarkedRefIds((prev) =>
      prev.includes(refId)
        ? prev.filter((id) => id !== refId)
        : [...prev, refId]
    );
  };

  const handleMarkExerciseSolved = (exerciseId: string) => {
    setSolvedExercises((prev) =>
      prev.includes(exerciseId) ? prev : [...prev, exerciseId]
    );
  };

  const handleOpenCertificates = () => {
    setCertTrack(trackFilter === 'all' ? 'all' : trackFilter);
    setCertOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D11] text-[#F1F5F9]">
      <TopNav activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeView === 'overview' && (
          <OverviewGrid
            progress={progress}
            solvedExerciseCount={solvedExercises.length}
            lastLessonId={activeLessonId}
            bookmarkedCount={bookmarkedLessonIds.length + bookmarkedRefIds.length}
            onNavigate={handleNavigate}
            onSelectTrack={handleSelectTrack}
            onSelectLesson={handleSelectLesson}
            onOpenInPlayground={handleOpenInPlayground}
            onOpenCommandSearch={() => setSearchOpen(true)}
            onOpenCertificates={handleOpenCertificates}
          />
        )}

        {activeView === 'tutorials' && (
          <TutorialsView
            activeLessonId={activeLessonId}
            trackFilter={trackFilter}
            completedIds={completedIds}
            bookmarkedLessonIds={bookmarkedLessonIds}
            solvedExerciseIds={solvedExercises}
            progress={progress}
            onTrackFilterChange={setTrackFilter}
            onSelectLesson={setActiveLessonId}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
            onToggleBookmark={handleToggleBookmarkLesson}
            onSolveExercise={handleMarkExerciseSolved}
            onOpenInPlayground={handleOpenInPlayground}
            onOpenCommandSearch={() => setSearchOpen(true)}
            onOpenCertificates={handleOpenCertificates}
          />
        )}

        {activeView === 'playground' && (
          <PlaygroundView
            code={playgroundCode}
            projectTitle={playgroundTitle}
            onChangeCode={setPlaygroundCode}
            onChangeTitle={setPlaygroundTitle}
          />
        )}

        {activeView === 'references' && (
          <ReferencesView
            bookmarkedRefIds={bookmarkedRefIds}
            onToggleBookmarkRef={handleToggleBookmarkRef}
            onOpenInPlayground={handleOpenInPlayground}
            onOpenCommandSearch={() => setSearchOpen(true)}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectTrack={handleSelectTrack}
        onSelectLesson={handleSelectLesson}
        onSelectReference={(_entryId, snippet, title) => {
          if (snippet) {
            handleOpenInPlayground(snippet, title);
          } else {
            handleNavigate('references');
          }
        }}
      />

      <TrackCertificateModal
        open={certOpen}
        certName={certName}
        selectedTrack={certTrack}
        progress={progress}
        solvedCount={solvedExercises.length}
        onChangeCertName={setCertName}
        onSelectTrack={setCertTrack}
        onClose={() => setCertOpen(false)}
      />
    </div>
  );
}
