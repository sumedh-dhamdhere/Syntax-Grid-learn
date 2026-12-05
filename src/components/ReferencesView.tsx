import { Bookmark, Check, Copy, Play, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { REFERENCE_ENTRIES, type CodeBundle } from '../data/curriculumData';
import { filterReferences, type TrackFilter } from '../utils/curriculum';

interface ReferencesViewProps {
  bookmarkedRefIds: string[];
  onToggleBookmarkRef: (id: string) => void;
  onOpenInPlayground: (code: CodeBundle, title?: string) => void;
  onOpenCommandSearch: () => void;
}

const FILTER_OPTIONS: { id: TrackFilter; label: string }[] = [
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

export function ReferencesView({
  bookmarkedRefIds,
  onToggleBookmarkRef,
  onOpenInPlayground,
  onOpenCommandSearch,
}: ReferencesViewProps) {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const base = filterReferences(REFERENCE_ENTRIES, trackFilter, searchQuery);
    if (!savedOnly) return base;
    const savedSet = new Set(bookmarkedRefIds);
    return base.filter((e) => savedSet.has(e.id));
  }, [trackFilter, searchQuery, savedOnly, bookmarkedRefIds]);

  const handleCopySyntax = async (id: string, syntax: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(syntax);
      }
    } catch {
      // ignore restricted clipboard permissions
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  return (
    <div className="mx-auto max-w-[1440px] border-x border-white/[0.08]">
      {/* Header Row */}
      <div className="border-b border-white/[0.08] bg-[#0B0D11] p-6 sm:p-10">
        <p className="text-xs font-medium text-emerald-400">
          Syntax Index · {REFERENCE_ENTRIES.length} Specifications Across 9 Tracks
        </p>
        <div className="mt-2 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
              Complete Language & Command Reference
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm text-slate-300">
              Fast, searchable specification sheets with parameter breakdowns, one-click syntax copy, bookmarks, and live demos.
            </p>
          </div>

          {/* Search & Track Segmented Filter */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <label htmlFor="ref-search" className="sr-only">
                  Search references
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="ref-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tag, property, or API..."
                  className="w-full sm:w-64 rounded-md border border-white/[0.12] bg-[#11141B] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setSavedOnly((s) => !s)}
                aria-pressed={savedOnly}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  savedOnly
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/[0.12] bg-[#11141B] text-slate-300 hover:text-white'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved ({bookmarkedRefIds.length})</span>
              </button>

              <button
                type="button"
                onClick={onOpenCommandSearch}
                aria-label="Open global quick search"
                className="rounded-md border border-white/[0.12] bg-[#11141B] px-2.5 py-2 font-mono text-xs text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                ⌘K
              </button>
            </div>

            <div
              role="group"
              aria-label="Reference language filter"
              className="flex flex-wrap items-center gap-1 rounded-md border border-white/[0.1] bg-[#11141B] p-1"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = trackFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrackFilter(opt.id)}
                    className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-emerald-500 text-[#052E1C] font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* High-Density Architectural Data Grid Table */}
      <div className="bg-[#0B0D11]">
        {filtered.length === 0 ? (
          <div className="p-14 text-center">
            <p className="text-sm text-slate-300">
              {savedOnly
                ? 'No saved reference specs match your active filter.'
                : `No reference entries match "${searchQuery}".`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSavedOnly(false);
                setTrackFilter('all');
              }}
              className="mt-4 rounded-md border border-white/[0.14] px-4 py-2 text-xs font-medium text-emerald-400 hover:bg-white/[0.04] cursor-pointer"
            >
              Clear Search Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#11141B] text-xs text-slate-400">
                  <th scope="col" className="px-6 py-3.5 font-medium">
                    Symbol / API
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-medium">
                    Track & Category
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-medium">
                    Syntax Pattern
                  </th>
                  <th scope="col" className="px-6 py-3.5 font-medium">
                    Description & Attributes
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {filtered.map((entry) => {
                  const isSaved = bookmarkedRefIds.includes(entry.id);
                  const isCopied = copiedId === entry.id;
                  return (
                    <tr key={entry.id} className="transition-colors hover:bg-[#11141B]/70 align-top">
                      <th
                        scope="row"
                        className="px-6 py-4 font-mono text-sm font-semibold text-emerald-300 whitespace-nowrap"
                      >
                        {entry.symbol}
                      </th>
                      <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                        {entry.track.toUpperCase()} · {entry.category}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-200 max-w-xs">
                        {entry.syntax}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-300 max-w-md">
                        <p>{entry.summary}</p>
                        {entry.attributes && entry.attributes.length > 0 && (
                          <dl className="mt-2 space-y-1 border-t border-white/[0.06] pt-2 text-xs">
                            {entry.attributes.map((attr) => (
                              <div key={attr.name} className="flex gap-2">
                                <dt className="font-mono text-emerald-300 shrink-0">{attr.name}:</dt>
                                <dd className="text-slate-400">{attr.description}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopySyntax(entry.id, entry.syntax)}
                            aria-label={`Copy syntax for ${entry.symbol}`}
                            className="inline-flex items-center gap-1 rounded border border-white/[0.12] bg-[#11141B] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{isCopied ? 'Copied' : 'Copy'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleBookmarkRef(entry.id)}
                            aria-pressed={isSaved}
                            aria-label={`Bookmark ${entry.symbol}`}
                            className={`inline-flex items-center justify-center rounded border px-2 py-1.5 text-xs cursor-pointer ${
                              isSaved
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                                : 'border-white/[0.12] bg-[#11141B] text-slate-400 hover:text-white'
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${isSaved ? 'fill-emerald-400' : ''}`}
                            />
                          </button>

                          {entry.snippet && (
                            <button
                              type="button"
                              onClick={() => onOpenInPlayground(entry.snippet!, entry.symbol)}
                              className="inline-flex items-center gap-1.5 rounded border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 cursor-pointer"
                            >
                              <Play className="h-3 w-3" />
                              <span>Try Code</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
