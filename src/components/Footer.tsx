import type { PageView } from './TopNav';

interface FooterProps {
  onNavigate: (view: PageView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#0B0D11]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 border-x border-white/[0.08] px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-sm font-semibold tracking-tight text-slate-100">
            SyntaxGrid
          </span>
          <p className="text-xs text-slate-400">
            Nine-track software engineering curriculum with live in-browser runtimes, syntax specs, and an instant multi-pane sandbox.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tutorials')}
            className="hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            Tutorials
          </button>
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            Playground
          </button>
          <button
            type="button"
            onClick={() => onNavigate('references')}
            className="hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            References
          </button>
        </nav>
      </div>
    </footer>
  );
}
