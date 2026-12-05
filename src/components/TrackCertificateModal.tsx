import { Award, CheckCircle2, Printer, X } from 'lucide-react';
import { LESSONS, PRACTICE_EXERCISES, TRACK_METADATA, type TrackId } from '../data/curriculumData';
import type { ProgressStats } from '../utils/curriculum';

interface TrackCertificateModalProps {
  open: boolean;
  certName: string;
  selectedTrack: TrackId | 'all';
  progress: ProgressStats;
  solvedCount: number;
  onChangeCertName: (name: string) => void;
  onSelectTrack: (track: TrackId | 'all') => void;
  onClose: () => void;
}

export function TrackCertificateModal({
  open,
  certName,
  selectedTrack,
  progress,
  solvedCount,
  onChangeCertName,
  onSelectTrack,
  onClose,
}: TrackCertificateModalProps) {
  if (!open) return null;

  const masteredTracks = TRACK_METADATA.filter(
    (t) =>
      progress.byTrack[t.id].total > 0 &&
      progress.byTrack[t.id].completed === progress.byTrack[t.id].total
  );

  const selectedMeta =
    selectedTrack === 'all'
      ? null
      : TRACK_METADATA.find((t) => t.id === selectedTrack) ?? null;

  const selectedStats =
    selectedTrack === 'all' ? null : progress.byTrack[selectedTrack];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Milestone and track mastery certificate"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl border border-white/[0.14] bg-[#0B0D11] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141B] px-6 py-4 print:hidden">
          <div className="flex items-center gap-2 text-emerald-400">
            <Award className="h-4 w-4" />
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Track Mastery & Milestone Certificate
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px_auto] gap-3 items-end print:hidden">
            <div>
              <label
                htmlFor="modal-cert-name"
                className="block text-xs font-medium text-slate-300"
              >
                Learner Name
              </label>
              <input
                id="modal-cert-name"
                type="text"
                maxLength={60}
                value={certName}
                onChange={(e) => onChangeCertName(e.target.value)}
                placeholder="Enter your full name"
                className="mt-1.5 w-full rounded-md border border-white/[0.14] bg-[#11141B] px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="modal-cert-track"
                className="block text-xs font-medium text-slate-300"
              >
                Certificate Scope
              </label>
              <select
                id="modal-cert-track"
                value={selectedTrack}
                onChange={(e) => onSelectTrack(e.target.value as TrackId | 'all')}
                className="mt-1.5 w-full rounded-md border border-white/[0.14] bg-[#11141B] px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none cursor-pointer"
              >
                <option value="all">Full Curriculum Summary</option>
                {TRACK_METADATA.map((t) => {
                  const st = progress.byTrack[t.id];
                  return (
                    <option key={t.id} value={t.id}>
                      {t.shortLabel} ({st.completed}/{st.total})
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#052E1C] hover:bg-emerald-400 whitespace-nowrap cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
          </div>

          <div className="certificate-print relative border border-emerald-500/40 bg-[#11141B] p-8 sm:p-10 text-center">
            <div className="border border-white/[0.06] p-6 sm:p-8">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-emerald-400">
                SYNTAXGRID · {selectedMeta ? `${selectedMeta.shortLabel.toUpperCase()} TRACK` : 'CURRICULUM CREDENTIAL'}
              </p>
              <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-50">
                {selectedMeta ? `${selectedMeta.name} Mastery` : 'Engineering Curriculum Record'}
              </h3>
              <p className="mt-3 text-sm text-slate-400">Presented in recognition of verified completion by</p>

              <p className="mx-auto mt-3 max-w-md border-b border-white/[0.14] pb-3 font-display text-2xl font-semibold text-emerald-300">
                {certName.trim() || 'Dedicated Developer'}
              </p>

              <p className="mt-4 text-sm text-slate-300 tabular-nums">
                {selectedMeta && selectedStats
                  ? `Completed ${selectedStats.completed} of ${selectedStats.total} modules in ${selectedMeta.name}.`
                  : masteredTracks.length > 0
                    ? `Mastered tracks: ${masteredTracks.map((t) => t.shortLabel).join(', ')} · ${progress.completedCount}/${LESSONS.length} lessons · ${solvedCount}/${PRACTICE_EXERCISES.length} drills.`
                    : `Completed ${progress.completedCount} of ${LESSONS.length} lessons and solved ${solvedCount} of ${PRACTICE_EXERCISES.length} practice drills.`}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-5 text-left font-mono text-[11px] text-slate-400 tabular-nums">
                <div>
                  <span className="block text-slate-500">Issued</span>
                  <span className="mt-0.5 block text-slate-200">
                    {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <div className="text-center">
                  <span className="block text-slate-500">Progress</span>
                  <span className="mt-0.5 block text-emerald-300">
                    {selectedStats
                      ? `${selectedStats.completed}/${selectedStats.total} modules`
                      : `${progress.percentage}% curriculum`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-slate-500">Credential</span>
                  <span className="mt-0.5 block text-slate-200">
                    SG-{String(progress.completedCount * 17 + solvedCount * 11 + 104).padStart(4, '0')}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-4 print:hidden">
                {TRACK_METADATA.map((t) => {
                  const st = progress.byTrack[t.id];
                  const mastered = st.total > 0 && st.completed === st.total;
                  return (
                    <span
                      key={t.id}
                      className={`inline-flex items-center gap-1 text-xs font-mono tabular-nums ${
                        mastered ? 'text-emerald-400 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {mastered && <CheckCircle2 className="h-3.5 w-3.5" />}
                      <span>
                        {t.shortLabel} {st.completed}/{st.total}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
