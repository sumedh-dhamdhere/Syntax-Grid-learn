import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  LESSONS,
  REFERENCE_ENTRIES,
  TRACK_METADATA,
  type CodeBundle,
  type TrackId,
} from '../data/curriculumData';

interface SearchEntry {
  id: string;
  title: string;
  meta: string;
  kind: 'track' | 'lesson' | 'reference';
  track?: TrackId;
  lessonId?: string;
  snippet?: CodeBundle;
}

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTrack: (track: TrackId) => void;
  onSelectLesson: (lessonId: string) => void;
  onSelectReference: (entryId: string, snippet?: CodeBundle, title?: string) => void;
}

export function CommandSearchModal({
  open,
  onClose,
  onSelectTrack,
  onSelectLesson,
  onSelectReference,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allEntries: SearchEntry[] = useMemo(() => {
    const tracks: SearchEntry[] = TRACK_METADATA.map((t) => ({
      id: `track-${t.id}`,
      title: t.name,
      meta: `Track · ${t.category} · ${t.estimatedTime}`,
      kind: 'track',
      track: t.id,
    }));
    const lessonItems: SearchEntry[] = LESSONS.map((l) => ({
      id: `lesson-${l.id}`,
      title: `${l.moduleNumber}. ${l.title}`,
      meta: `Lesson · ${l.track.toUpperCase()} · ${l.readMinutes} min`,
      kind: 'lesson',
      lessonId: l.id,
    }));
    const refs: SearchEntry[] = REFERENCE_ENTRIES.map((r) => ({
      id: r.id,
      title: r.symbol,
      meta: `Reference · ${r.track.toUpperCase()} · ${r.category}`,
      kind: 'reference',
      snippet: r.snippet,
    }));
    return [...tracks, ...lessonItems, ...refs];
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 10);
    return allEntries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allEntries, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const activateEntry = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    onClose();
    if (entry.kind === 'track' && entry.track) {
      onSelectTrack(entry.track);
    } else if (entry.kind === 'lesson' && entry.lessonId) {
      onSelectLesson(entry.lessonId);
    } else if (entry.kind === 'reference') {
      onSelectReference(entry.id, entry.snippet, entry.title);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (matches.length ? (prev + 1) % matches.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        matches.length ? (prev - 1 + matches.length) % matches.length : 0
      );
      return;
    }
    if (e.key === 'Enter' && matches.length > 0) {
      e.preventDefault();
      activateEntry(matches[activeIndex] ?? matches[0]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search across lessons, tracks, and references"
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
    >
      <div className="w-full max-w-xl border border-white/[0.14] bg-[#11141B] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
          <Search aria-hidden="true" className="h-4 w-4 text-emerald-400 shrink-0" />
          <label htmlFor="cmd-search-input" className="sr-only">
            Search lessons, tracks, and syntax
          </label>
          <input
            ref={inputRef}
            id="cmd-search-input"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a track, lesson, or syntax reference..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          role="listbox"
          aria-label="Search results"
          className="max-h-[340px] overflow-y-auto divide-y divide-white/[0.06]"
        >
          {matches.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-400">
              No matching lessons or specs for "{query}". Try HTML, CSS Grid, SQL, or Python.
            </p>
          ) : (
            matches.map((entry, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => activateEntry(entry)}
                  className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors cursor-pointer ${
                    selected ? 'bg-emerald-500/15 text-slate-50' : 'text-slate-300 hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{entry.title}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{entry.meta}</div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0B0D11] px-4 py-2 text-[11px] text-slate-400">
          <span>Use Up/Down arrows and Enter to navigate</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
