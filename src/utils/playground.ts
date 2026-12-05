import type { CodeBundle } from '../data/curriculumData';

export interface ConsoleEntry {
  id: string;
  level: 'log' | 'warn' | 'error' | 'info';
  message: string;
  timestamp: string;
}

export interface PlaygroundPreset {
  id: string;
  title: string;
  category: string;
  description: string;
  code: CodeBundle;
}

export const PLAYGROUND_MESSAGE_SOURCE = 'syntaxgrid-playground-console';

export function formatConsoleValue(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function escapeInlineTag(code: string, tag: 'style' | 'script'): string {
  return String(code).replace(new RegExp(`</(${tag})`, 'gi'), '<\\/$1');
}

function extendHtmlDocument(
  source: string,
  headStart: string,
  headEnd: string,
  bodyEnd: string
): string {
  const open = /<head(?=[\s>/])[^>]*>/i.exec(source) || /<html(?=[\s>/])[^>]*>/i.exec(source);
  const a = open ? open.index + open[0].length : 0;

  const headClose = /<\/head\s*>/i.exec(source);
  const b = headClose && headClose.index >= a ? headClose.index : a;

  const lower = source.toLowerCase();
  let c = lower.lastIndexOf('</body');
  if (c < 0) c = lower.lastIndexOf('</html');
  if (c < b) c = source.length;

  return (
    source.slice(0, a) +
    headStart +
    source.slice(a, b) +
    headEnd +
    source.slice(b, c) +
    bodyEnd +
    source.slice(c)
  );
}

export function compilePlaygroundDocument(params: {
  html: string;
  css: string;
  js: string;
  channelId: string;
}): string {
  const { html, css, js, channelId } = params;
  const safeChannel = JSON.stringify(channelId);
  const safeSource = JSON.stringify(PLAYGROUND_MESSAGE_SOURCE);

  const safeCss = css ? `<style>*, *::before, *::after { box-sizing: border-box; }\n${escapeInlineTag(css, 'style')}</style>` : '';
  const escapedJs = escapeInlineTag(js, 'script');

  const bridgeScript = `<script>
    (function () {
      const CHANNEL = ${safeChannel};
      const SOURCE = ${safeSource};
      function serialize(val) {
        if (val === null) return 'null';
        if (val === undefined) return 'undefined';
        if (typeof val === 'string') return val;
        if (typeof val === 'number' || typeof val === 'boolean') return String(val);
        if (val instanceof Error) return val.name + ': ' + val.message;
        try {
          var json = JSON.stringify(val);
          return json === undefined ? String(val) : json;
        } catch (e) { return String(val); }
      }
      function emit(level, args) {
        try {
          window.parent.postMessage({
            source: SOURCE,
            channelId: CHANNEL,
            level: level,
            message: Array.prototype.slice.call(args).map(serialize).join(' ')
          }, '*');
        } catch (err) {}
      }
      ['log', 'warn', 'error', 'info'].forEach(function (k) {
        var orig = console[k];
        console[k] = function () {
          emit(k, arguments);
          if (orig) orig.apply(console, arguments);
        };
      });
      window.addEventListener('error', function (event) {
        emit('error', [event.message + (event.lineno ? ' (line ' + event.lineno + ')' : '')]);
      });
      window.addEventListener('unhandledrejection', function (event) {
        emit('error', ['Unhandled Promise rejection:', event.reason]);
      });
      // Provide in-memory storage stand-ins inside strict sandboxed frames
      ['localStorage', 'sessionStorage'].forEach(function (name) {
        try { window[name].getItem('__probe__'); return; } catch (e) {}
        var mem = new Map();
        Object.defineProperty(window, name, {
          configurable: true,
          value: {
            getItem: function (k) { return mem.has(String(k)) ? mem.get(String(k)) : null; },
            setItem: function (k, v) { mem.set(String(k), String(v)); },
            removeItem: function (k) { mem.delete(String(k)); },
            clear: function () { mem.clear(); },
            key: function (i) { var keys = Array.from(mem.keys()); return i < keys.length ? keys[i] : null; },
            get length() { return mem.size; }
          }
        });
      });
      // Keep internal hash anchors and non-dialog form submissions inside the preview
      document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[href^="#"]');
        if (!link || e.defaultPrevented) return;
        e.preventDefault();
        location.hash = link.getAttribute('href');
      });
      document.addEventListener('submit', function (e) {
        var method = (e.target.getAttribute('method') || '').toLowerCase();
        if (e.defaultPrevented || method === 'dialog') return;
        e.preventDefault();
        console.info('Form submitted inside sandboxed preview.');
      });
    })();
  </script>`;

  const userScript = escapedJs
    ? `<script>\n    try {\n      ${escapedJs}\n    } catch (err) {\n      console.error(err);\n    }\n  </script>`
    : '';

  const source = String(html || '');
  if (/<html[\s>]/i.test(source)) {
    return extendHtmlDocument(source, bridgeScript, safeCss, userScript);
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${bridgeScript}
  ${safeCss}
</head>
<body>
  ${source}
  ${userScript}
</body>
</html>`;
}

export const PLAYGROUND_PRESETS: PlaygroundPreset[] = [
  {
    id: 'preset-bento-grid',
    title: 'Architectural Bento Matrix',
    category: 'HTML + CSS Grid',
    description: '1px hairline grid layout with interactive cell highlighting and CSS custom properties.',
    code: {
      html: `<main class="matrix">
  <header class="cell span-2">
    <span class="meta">HTML5 · CSS Grid · ES2025</span>
    <h1>Architectural Grid Studio</h1>
    <p>Inspect how 1px gap lines create crisp surface separation without nested borders.</p>
    <button id="shuffleBtn" type="button">Highlight Active Track</button>
  </header>
  <section class="cell" data-track="html">
    <h2>01. Semantic DOM</h2>
    <p>Landmarks, tables, and accessible forms form the structural foundation.</p>
  </section>
  <section class="cell" data-track="css">
    <h2>02. Fluid Tracks</h2>
    <p>Repeat auto-fit tracks adapt seamlessly across desktop and mobile.</p>
  </section>
  <section class="cell span-2" data-track="js">
    <h2>03. Event Delegation</h2>
    <p id="eventLog">Click any grid tile to log its track identifier in the console.</p>
  </section>
</main>`,
      css: `:root {
  --bg: #0b0d11;
  --surface: #11141b;
  --hairline: rgba(255, 255, 255, 0.1);
  --accent: #10b981;
}
body {
  margin: 0;
  padding: 20px;
  background: var(--bg);
  color: #f1f5f9;
  font-family: system-ui, -apple-system, sans-serif;
}
.matrix {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: var(--hairline);
  border: 1px solid var(--hairline);
}
.cell {
  background: var(--surface);
  padding: 24px;
  transition: background-color 160ms ease;
  cursor: pointer;
}
.cell.active {
  background: #0f211a;
}
.span-2 { grid-column: span 2; }
.meta { font-size: 12px; color: var(--accent); display: block; margin-bottom: 8px; }
h1 { margin: 0 0 8px; font-size: 24px; }
h2 { margin: 0 0 6px; font-size: 16px; }
p { margin: 0; color: #94a3b8; font-size: 14px; line-height: 1.5; }
button {
  margin-top: 16px;
  background: var(--accent);
  color: #052e1c;
  border: 0;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
}`,
      js: `const matrix = document.querySelector('.matrix');
const cells = Array.from(document.querySelectorAll('.cell[data-track]'));
const logEl = document.getElementById('eventLog');
let index = 0;

document.getElementById('shuffleBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  cells.forEach((c) => c.classList.remove('active'));
  const target = cells[index % cells.length];
  target.classList.add('active');
  index += 1;
  console.log('Highlighted track:', target.dataset.track);
});

matrix.addEventListener('click', (e) => {
  const tile = e.target.closest('.cell[data-track]');
  if (!tile) return;
  cells.forEach((c) => c.classList.remove('active'));
  tile.classList.add('active');
  logEl.textContent = 'Selected track: ' + tile.dataset.track.toUpperCase();
  console.log('Clicked grid tile:', tile.dataset.track);
});`,
    },
  },
  {
    id: 'preset-interactive-calc',
    title: 'CSS Spacing Scale Calculator',
    category: 'JavaScript + Tokens',
    description: 'Interactive modular spacing generator calculating exact pixel and rem tokens.',
    code: {
      html: `<section class="scale-app">
  <div class="header">
    <h1>Modular Type & Space Scale</h1>
    <label for="ratioSelect">Ratio:
      <select id="ratioSelect">
        <option value="1.2">1.200 — Minor Third</option>
        <option value="1.25" selected>1.250 — Major Third</option>
        <option value="1.333">1.333 — Perfect Fourth</option>
      </select>
    </label>
  </div>
  <div id="scaleTable" class="rows"></div>
</section>`,
      css: `body {
  margin: 0;
  padding: 20px;
  background: #0b0d11;
  color: #f1f5f9;
  font-family: system-ui, sans-serif;
}
.scale-app {
  border: 1px solid rgba(255,255,255,0.12);
  background: #11141b;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}
h1 { margin: 0; font-size: 16px; }
select {
  background: #0b0d11;
  color: #f8fafc;
  border: 1px solid rgba(255,255,255,0.18);
  padding: 6px 10px;
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  font-variant-numeric: tabular-nums;
}
.mono { font-family: monospace; color: #34d399; font-size: 13px; }`,
      js: `const select = document.getElementById('ratioSelect');
const table = document.getElementById('scaleTable');

function renderScale(ratio) {
  const steps = ['xs', 'sm', 'base', 'lg', 'xl', '2xl'];
  table.innerHTML = steps.map((name, idx) => {
    const px = Math.round(16 * Math.pow(ratio, idx - 2) * 10) / 10;
    return \`<div class="row">
      <span>--space-\${name}</span>
      <span class="mono">\${px}px / \${(px / 16).toFixed(2)}rem</span>
    </div>\`;
  }).join('');
  console.log('Generated scale at ratio', ratio);
}

select.addEventListener('change', (e) => renderScale(Number(e.target.value)));
renderScale(Number(select.value));`,
    },
  },
  {
    id: 'preset-canvas-motion',
    title: 'HTML5 Canvas Geometric Lattice',
    category: 'Canvas 2D + JS',
    description: 'Interactive 2D canvas lattice responding smoothly to pointer coordinates.',
    code: {
      html: `<div class="canvas-shell">
  <canvas id="lattice" width="560" height="320"></canvas>
  <div class="bar">
    <span>Move pointer across the lattice</span>
    <button id="pauseBtn" type="button">Pause Motion</button>
  </div>
</div>`,
      css: `body {
  margin: 0;
  padding: 20px;
  background: #0b0d11;
  color: #f1f5f9;
  font-family: system-ui, sans-serif;
}
.canvas-shell {
  border: 1px solid rgba(255,255,255,0.12);
  background: #11141b;
  max-width: 560px;
}
canvas { display: block; width: 100%; height: auto; }
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid rgba(255,255,255,0.1);
  font-size: 13px;
  color: #94a3b8;
}
button {
  background: #10b981;
  color: #052e1c;
  border: 0;
  padding: 7px 14px;
  font-weight: 600;
  cursor: pointer;
}`,
      js: `const canvas = document.getElementById('lattice');
const ctx = canvas.getContext('2d');
const pauseBtn = document.getElementById('pauseBtn');
let pointer = { x: 280, y: 160 };
let paused = false;
let t = 0;

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  pointer.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
});

pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume Motion' : 'Pause Motion';
  console.log('Lattice motion paused:', paused);
});

function draw() {
  ctx.fillStyle = '#0b0d11';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!paused) t += 0.03;

  for (let x = 28; x < canvas.width; x += 28) {
    for (let y = 28; y < canvas.height; y += 28) {
      const dx = pointer.x - x;
      const dy = pointer.y - y;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(1.5, 6 - dist / 45 + Math.sin(t + x * 0.02) * 0.8);
      ctx.fillStyle = dist < 120 ? '#10b981' : 'rgba(241, 245, 249, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  requestAnimationFrame(draw);
}
draw();`,
    },
  },
];
