import {
  Check,
  Columns3,
  GripHorizontal,
  Laptop,
  Play,
  RotateCcw,
  Share2,
  Smartphone,
  Tablet,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { CodeBundle } from '../data/curriculumData';
import {
  compilePlaygroundDocument,
  PLAYGROUND_MESSAGE_SOURCE,
  PLAYGROUND_PRESETS,
  type ConsoleEntry,
} from '../utils/playground';
import { encodePlaygroundShare } from '../utils/urlShare';
import { CodeMirrorEditor, type CodeLanguage } from './CodeMirrorEditor';

interface PlaygroundViewProps {
  code: CodeBundle;
  projectTitle: string;
  onChangeCode: (next: CodeBundle) => void;
  onChangeTitle: (title: string) => void;
}

type EditorPane = 'html' | 'css' | 'js';
type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type ConsoleFilter = 'all' | 'log' | 'warn' | 'error';

function CodePane({
  id,
  label,
  filename,
  language,
  value,
  onChange,
  onRunShortcut,
  onCursorMove,
}: {
  id: string;
  label: string;
  filename: string;
  language: CodeLanguage;
  value: string;
  onChange: (next: string) => void;
  onRunShortcut: () => void;
  onCursorMove: (line: number, col: number) => void;
}) {
  return (
    <div className="flex h-full min-h-[220px] flex-col bg-[#0B0D11]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141B] px-3.5 py-2">
        <span className="font-mono text-xs font-medium text-slate-200">
          {filename}
        </span>
        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
          {value.split('\n').length} lines
        </span>
      </div>

      <div className="flex-1 overflow-hidden">
        <CodeMirrorEditor
          id={id}
          ariaLabel={label}
          language={language}
          value={value}
          onChange={onChange}
          onRunShortcut={onRunShortcut}
          onCursorMove={onCursorMove}
        />
      </div>
    </div>
  );
}

export function PlaygroundView({
  code,
  projectTitle,
  onChangeCode,
  onChangeTitle,
}: PlaygroundViewProps) {
  const channelId = useId();
  const [layoutMode, setLayoutMode] = useState<'split' | 'tabs'>('split');
  const [activeTab, setActiveTab] = useState<EditorPane>('html');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [autoRun, setAutoRun] = useState(true);
  const [consoleOpen, setConsoleOpen] = useState(true);
  const [consoleFilter, setConsoleFilter] = useState<ConsoleFilter>('all');
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);
  const [runNonce, setRunNonce] = useState(0);
  const [compiledCode, setCompiledCode] = useState<CodeBundle>(code);
  const [shareCopied, setShareCopied] = useState(false);
  const [editorHeight, setEditorHeight] = useState(410);
  const [cursorPos, setCursorPos] = useState<{ line: number; col: number }>({
    line: 1,
    col: 1,
  });

  const dragStateRef = useRef<{ startY: number; startHeight: number } | null>(null);

  useEffect(() => {
    setCompiledCode(code);
    setConsoleLogs([]);
    setRunNonce((n) => n + 1);
  }, [projectTitle]);

  useEffect(() => {
    if (!autoRun) return;
    const timer = window.setTimeout(() => {
      setCompiledCode(code);
      setConsoleLogs([]);
      setRunNonce((n) => n + 1);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [code, autoRun]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const payload = event.data;
      if (
        !payload ||
        payload.source !== PLAYGROUND_MESSAGE_SOURCE ||
        payload.channelId !== channelId
      ) {
        return;
      }
      const entry: ConsoleEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        level: payload.level ?? 'log',
        message: String(payload.message ?? ''),
        timestamp: new Date().toLocaleTimeString([], {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
      setConsoleLogs((prev) => [...prev.slice(-49), entry]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [channelId]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state) return;
      const next = Math.min(620, Math.max(240, state.startHeight + (e.clientY - state.startY)));
      setEditorHeight(next);
    };
    const onPointerUp = () => {
      dragStateRef.current = null;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const srcDoc = useMemo(
    () =>
      compilePlaygroundDocument({
        html: compiledCode.html,
        css: compiledCode.css,
        js: compiledCode.js,
        channelId,
      }),
    [compiledCode, channelId]
  );

  const visibleLogs = useMemo(() => {
    if (consoleFilter === 'all') return consoleLogs;
    return consoleLogs.filter((entry) => entry.level === consoleFilter);
  }, [consoleLogs, consoleFilter]);

  const handleManualRun = () => {
    setCompiledCode(code);
    setConsoleLogs([]);
    setRunNonce((n) => n + 1);
  };

  const handlePresetChange = (presetId: string) => {
    const found = PLAYGROUND_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    onChangeTitle(found.title);
    onChangeCode(found.code);
    setCompiledCode(found.code);
    setConsoleLogs([]);
    setRunNonce((n) => n + 1);
  };

  const handleReset = () => {
    const defaultPreset = PLAYGROUND_PRESETS[0];
    onChangeTitle(defaultPreset.title);
    onChangeCode(defaultPreset.code);
    setCompiledCode(defaultPreset.code);
    setConsoleLogs([]);
    setRunNonce((n) => n + 1);
  };

  const handleShareLink = async () => {
    const encoded = encodePlaygroundShare({ title: projectTitle, code });
    const nextHash = `#pg=${encoded}`;
    window.history.replaceState(null, '', nextHash);
    const fullUrl = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
    } catch {
      // Clipboard write may be blocked in restricted headless frames; URL hash is still updated
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2200);
  };

  const handleCursorMove = (line: number, col: number) => {
    setCursorPos({ line, col });
  };

  const handleStartResize = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dragStateRef.current = { startY: e.clientY, startHeight: editorHeight };
  };

  const previewWidthClass =
    viewport === 'mobile'
      ? 'w-[375px] max-w-full border-x border-white/[0.12]'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full border-x border-white/[0.12]'
        : 'w-full';

  return (
    <div className="mx-auto max-w-[1440px] border-x border-white/[0.08]">
      {/* Playground Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#11141B] px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="preset-select" className="sr-only">
              Load starter preset
            </label>
            <select
              id="preset-select"
              value={PLAYGROUND_PRESETS.find((p) => p.title === projectTitle)?.id ?? ''}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="rounded-md border border-white/[0.12] bg-[#0B0D11] px-3 py-1.5 text-xs font-medium text-slate-100 focus:border-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="" disabled>
                Active: {projectTitle}
              </option>
              {PLAYGROUND_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  Preset: {preset.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleManualRun}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-[#052E1C] transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Code</span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={autoRun}
              onChange={(e) => setAutoRun(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-500"
            />
            <span>Auto-Run</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLayoutMode((m) => (m === 'split' ? 'tabs' : 'split'))}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B0D11] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-white/[0.24] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Columns3 className="h-3.5 w-3.5 text-emerald-400" />
            <span>{layoutMode === 'split' ? '3-Pane Grid' : 'Single Tab'}</span>
          </button>

          <div
            role="group"
            aria-label="Preview viewport width"
            className="flex items-center rounded-md border border-white/[0.12] bg-[#0B0D11] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Desktop preview width"
              aria-pressed={viewport === 'desktop'}
              className={`rounded px-2 py-1 text-xs transition-colors cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              aria-label="Tablet preview width"
              aria-pressed={viewport === 'tablet'}
              className={`rounded px-2 py-1 text-xs transition-colors cursor-pointer ${
                viewport === 'tablet'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Mobile preview width"
              aria-pressed={viewport === 'mobile'}
              className={`rounded px-2 py-1 text-xs transition-colors cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#0B0D11] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {shareCopied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>{shareCopied ? 'Link Copied' : 'Share Link'}</span>
          </button>
        </div>
      </div>

      {/* Main Editor + Preview Architectural Grid */}
      <div className="flex flex-col">
        {/* Top Zone: HTML / CSS / JS CodeMirror Editors */}
        <div className="border-b border-white/[0.08]">
          {layoutMode === 'split' ? (
            <>
              <div className="flex items-center gap-1 border-b border-white/[0.08] bg-[#11141B] px-3 py-2 lg:hidden">
                {(['html', 'css', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded px-3 py-1.5 font-mono text-xs font-medium cursor-pointer ${
                      activeTab === tab
                        ? 'bg-emerald-500 text-[#052E1C] font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {tab === 'html' ? 'index.html' : tab === 'css' ? 'styles.css' : 'app.js'}
                  </button>
                ))}
              </div>

              <div
                style={{ height: `${editorHeight}px` }}
                className="hidden lg:grid lg:grid-cols-3 divide-x divide-white/[0.08]"
              >
                <CodePane
                  id="editor-html"
                  label="HTML5 Editor"
                  filename="index.html"
                  language="html"
                  value={code.html}
                  onChange={(html) => onChangeCode({ ...code, html })}
                  onRunShortcut={handleManualRun}
                  onCursorMove={handleCursorMove}
                />
                <CodePane
                  id="editor-css"
                  label="CSS3 Editor"
                  filename="styles.css"
                  language="css"
                  value={code.css}
                  onChange={(css) => onChangeCode({ ...code, css })}
                  onRunShortcut={handleManualRun}
                  onCursorMove={handleCursorMove}
                />
                <CodePane
                  id="editor-js"
                  label="JavaScript Editor"
                  filename="app.js"
                  language="javascript"
                  value={code.js}
                  onChange={(js) => onChangeCode({ ...code, js })}
                  onRunShortcut={handleManualRun}
                  onCursorMove={handleCursorMove}
                />
              </div>

              <div className="h-[340px] lg:hidden">
                {activeTab === 'html' && (
                  <CodePane
                    id="editor-html-mobile"
                    label="HTML5 Editor"
                    filename="index.html"
                    language="html"
                    value={code.html}
                    onChange={(html) => onChangeCode({ ...code, html })}
                    onRunShortcut={handleManualRun}
                    onCursorMove={handleCursorMove}
                  />
                )}
                {activeTab === 'css' && (
                  <CodePane
                    id="editor-css-mobile"
                    label="CSS3 Editor"
                    filename="styles.css"
                    language="css"
                    value={code.css}
                    onChange={(css) => onChangeCode({ ...code, css })}
                    onRunShortcut={handleManualRun}
                    onCursorMove={handleCursorMove}
                  />
                )}
                {activeTab === 'js' && (
                  <CodePane
                    id="editor-js-mobile"
                    label="JavaScript Editor"
                    filename="app.js"
                    language="javascript"
                    value={code.js}
                    onChange={(js) => onChangeCode({ ...code, js })}
                    onRunShortcut={handleManualRun}
                    onCursorMove={handleCursorMove}
                  />
                )}
              </div>
            </>
          ) : (
            <div style={{ height: `${editorHeight}px` }} className="flex flex-col">
              <div className="flex items-center gap-1 border-b border-white/[0.08] bg-[#11141B] px-4 py-2">
                {(['html', 'css', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded px-3 py-1 font-mono text-xs font-medium cursor-pointer ${
                      activeTab === tab
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {tab === 'html' ? 'index.html' : tab === 'css' ? 'styles.css' : 'app.js'}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-hidden">
                {activeTab === 'html' && (
                  <CodePane
                    id="editor-html-wide"
                    label="HTML5 Editor"
                    filename="index.html"
                    language="html"
                    value={code.html}
                    onChange={(html) => onChangeCode({ ...code, html })}
                    onRunShortcut={handleManualRun}
                    onCursorMove={handleCursorMove}
                  />
                )}
                {activeTab === 'css' && (
                  <CodePane
                    id="editor-css-wide"
                    label="CSS3 Editor"
                    filename="styles.css"
                    language="css"
                    value={code.css}
                    onChange={(css) => onChangeCode({ ...code, css })}
                    onRunShortcut={handleManualRun}
                    onCursorMove={handleCursorMove}
                  />
                )}
                {activeTab === 'js' && (
                  <CodePane
                    id="editor-js-wide"
                    label="JavaScript Editor"
                    filename="app.js"
                    language="javascript"
                    value={code.js}
                    onChange={(js) => onChangeCode({ ...code, js })}
                    onRunShortcut={handleManualRun}
                    onCursorMove={handleCursorMove}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Draggable Split Divider & Editor Context Strip */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0E1117] px-4 py-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
          <span className="truncate max-w-md">{projectTitle} · Ctrl/Cmd + Enter to run</span>

          <button
            type="button"
            role="separator"
            aria-orientation="horizontal"
            aria-label="Drag to resize editor height"
            onPointerDown={handleStartResize}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setEditorHeight((h) => Math.max(240, h - 20));
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setEditorHeight((h) => Math.min(620, h + 20));
              }
            }}
            className="hidden lg:inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-500 hover:bg-white/[0.05] hover:text-emerald-300 cursor-row-resize"
          >
            <GripHorizontal className="h-3.5 w-3.5" />
            <span>{editorHeight}px</span>
          </button>

          <span>
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
        </div>

        {/* Bottom Zone: Live Rendered Output + Console Drawer */}
        <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] divide-y xl:divide-y-0 xl:divide-x divide-white/[0.08]">
          <div className="flex flex-col bg-[#0D1016]">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141B] px-4 py-2">
              <span className="text-xs font-medium text-slate-300">
                Live Output · {viewport.charAt(0).toUpperCase() + viewport.slice(1)}
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                Build #{runNonce}
              </span>
            </div>

            <div className="flex flex-1 justify-center overflow-auto bg-[#07090C] min-h-[360px]">
              <iframe
                key={runNonce}
                title="Playground Live Output"
                data-testid="playground-preview-iframe"
                srcDoc={srcDoc}
                sandbox="allow-scripts allow-modals allow-forms"
                className={`h-full min-h-[360px] border-0 bg-[#0B0D11] transition-all duration-200 ${previewWidthClass}`}
              />
            </div>
          </div>

          <div className="flex flex-col bg-[#0B0D11]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#11141B] px-4 py-2">
              <button
                type="button"
                onClick={() => setConsoleOpen((o) => !o)}
                aria-expanded={consoleOpen}
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-200 cursor-pointer"
              >
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                <span>Console ({visibleLogs.length})</span>
              </button>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Filter console level"
                  className="flex items-center rounded border border-white/[0.08] bg-[#0B0D11] p-0.5 text-[10px]"
                >
                  {(['all', 'log', 'warn', 'error'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setConsoleFilter(lvl)}
                      className={`rounded px-1.5 py-0.5 font-mono uppercase cursor-pointer ${
                        consoleFilter === lvl
                          ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setConsoleLogs([])}
                  aria-label="Clear console output"
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {consoleOpen && (
              <div
                data-testid="playground-console-output"
                className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1.5 min-h-[200px] max-h-[360px]"
              >
                {visibleLogs.length === 0 ? (
                  <p className="text-slate-500 p-2">
                    {consoleLogs.length === 0
                      ? 'Console ready. Use console.log() in app.js to inspect runtime output.'
                      : `No ${consoleFilter} entries captured.`}
                  </p>
                ) : (
                  visibleLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className={`flex items-start gap-2.5 border-b border-white/[0.05] pb-1.5 ${
                        entry.level === 'error'
                          ? 'text-rose-300'
                          : entry.level === 'warn'
                            ? 'text-amber-300'
                            : 'text-slate-200'
                      }`}
                    >
                      <span className="text-[10px] text-slate-500 tabular-nums shrink-0 mt-0.5">
                        {entry.timestamp}
                      </span>
                      <span className="uppercase text-[10px] font-semibold shrink-0 mt-0.5">
                        {entry.level}
                      </span>
                      <span className="break-all">{entry.message}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
