export type TrackId =
  | 'html'
  | 'css'
  | 'javascript'
  | 'python'
  | 'sql'
  | 'react'
  | 'git'
  | 'node'
  | 'typescript';

export interface CodeBundle {
  html: string;
  css: string;
  js: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SyntaxRow {
  token: string;
  role: string;
  example: string;
}

export interface LessonChallenge {
  prompt: string;
  hint: string;
  checkLabel: string;
  requiredPatterns: string[];
  minOutputLines?: number;
}

export interface Lesson {
  id: string;
  track: TrackId;
  moduleNumber: string;
  title: string;
  readMinutes: number;
  summary: string;
  keyTakeaways: string[];
  syntaxRows: SyntaxRow[];
  runnableInBrowser: boolean;
  tryItCode?: CodeBundle;
  displayCode?: string;
  sampleLabel?: string;
  sampleOutput?: string;
  localSetupNote?: string;
  challenge?: LessonChallenge;
  quiz: QuizQuestion;
}

export interface ReferenceEntry {
  id: string;
  track: TrackId;
  symbol: string;
  category: string;
  syntax: string;
  summary: string;
  attributes?: { name: string; description: string }[];
  snippet?: CodeBundle;
}

export interface PracticeExercise {
  id: string;
  track: TrackId;
  topic: string;
  kind?: 'mcq' | 'fill';
  title: string;
  question: string;
  codeTemplate?: string;
  acceptedAnswers?: string[];
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TrackMeta {
  id: TrackId;
  name: string;
  shortLabel: string;
  category: string;
  subtitle: string;
  imagePath?: string;
  imageAlt?: string;
  overview: string;
  estimatedTime: string;
}

export const TRACK_METADATA: TrackMeta[] = [
  {
    id: 'html',
    name: 'HTML5 Foundations',
    shortLabel: 'HTML5',
    category: 'Markup',
    subtitle: 'Semantic markup, landmarks, accessible forms, and tabular data.',
    imagePath: '/src/assets/images/track_html_architecture_1796494039540.jpg',
    imageAlt: 'Architectural wireframe diagram representing semantic HTML5 document structure',
    overview: 'Build meaningful document trees that screen readers, search engines, and browsers parse with zero ambiguity.',
    estimatedTime: '2.5 hours',
  },
  {
    id: 'css',
    name: 'CSS3 Grid & Systems',
    shortLabel: 'CSS3',
    category: 'Styling',
    subtitle: 'Subgrid layouts, custom properties, fluid typography, and motion.',
    imagePath: '/src/assets/images/track_css_grid_studio_1796494040542.jpg',
    imageAlt: 'Minimalist Swiss grid composition with overlapping smoked glass planes',
    overview: 'Architect responsive multi-column grids, design tokens, and deterministic spacing scales without layout drift.',
    estimatedTime: '3 hours',
  },
  {
    id: 'javascript',
    name: 'JavaScript ES2025',
    shortLabel: 'JavaScript',
    category: 'Programming',
    subtitle: 'DOM orchestration, event delegation, state modules, and async fetch.',
    imagePath: '/src/assets/images/track_js_runtime_engine_1796494040032.jpg',
    imageAlt: 'Isometric technical diagram of interconnected JavaScript runtime nodes',
    overview: 'Wire interactive user interfaces, reactive state updates, and browser APIs using clean, zero-dependency JavaScript.',
    estimatedTime: '4 hours',
  },
  {
    id: 'python',
    name: 'Python Foundations',
    shortLabel: 'Python',
    category: 'Programming',
    subtitle: 'Readable syntax, data structures, loops, and error handling.',
    overview: 'Learn Python fundamentals for automation, scripting, and structured problem solving with clear sample outputs.',
    estimatedTime: '3 hours',
  },
  {
    id: 'sql',
    name: 'SQL Queries & Modeling',
    shortLabel: 'SQL',
    category: 'Database',
    subtitle: 'SELECT, WHERE filtering, JOINs, GROUP BY aggregation, and safe writes.',
    overview: 'Query, filter, join, and summarize relational tables with confidence.',
    estimatedTime: '2 hours',
  },
  {
    id: 'react',
    name: 'React Components',
    shortLabel: 'React',
    category: 'Framework',
    subtitle: 'JSX composition, props, state hooks, lists, and effects.',
    overview: 'Structure reusable declarative UI components and predictable state transitions.',
    estimatedTime: '3.5 hours',
  },
  {
    id: 'git',
    name: 'Git & GitHub Workflow',
    shortLabel: 'Git',
    category: 'Developer Tools',
    subtitle: 'Staging, branching, diffs, remotes, and safe history recovery.',
    overview: 'Track snapshots cleanly, isolate features on branches, and collaborate reliably.',
    estimatedTime: '90 min',
  },
  {
    id: 'node',
    name: 'Node.js Runtime',
    shortLabel: 'Node.js',
    category: 'Runtime',
    subtitle: 'ES modules, node:fs promises, environment config, and JSON HTTP APIs.',
    overview: 'Run JavaScript beyond the browser to build APIs, scripts, and backend services.',
    estimatedTime: '2 hours',
  },
  {
    id: 'typescript',
    name: 'TypeScript Type Systems',
    shortLabel: 'TypeScript',
    category: 'Programming',
    subtitle: 'Interfaces, union types, typed functions, and reusable generics.',
    overview: 'Add static type guarantees and self-documenting contracts to JavaScript apps.',
    estimatedTime: '2 hours',
  },
];

export const LESSONS: Lesson[] = [
  {
    id: 'html-semantic-landmarks',
    track: 'html',
    moduleNumber: '01',
    title: 'Semantic Document Landmarks',
    readMinutes: 6,
    summary: 'Replace generic div soup with native HTML5 landmarks so assistive technology and layout engines understand page hierarchy.',
    keyTakeaways: [
      'Use <header>, <nav>, <main>, <article>, <aside>, and <footer> to map structural regions.',
      'Maintain a single <h1> per primary document view and increment heading levels sequentially.',
      'Native <button> and <a href> elements provide built-in keyboard focus and Enter/Space activation.',
    ],
    syntaxRows: [
      { token: '<main>', role: 'Primary unique document content region', example: '<main id="content">...</main>' },
      { token: '<article>', role: 'Self-contained syndicatable composition', example: '<article class="lesson">...</article>' },
      { token: '<nav>', role: 'Major navigation link group', example: '<nav aria-label="Primary">...</nav>' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<header class="site-head">
  <strong>Architectural Journal</strong>
  <nav aria-label="Sections">
    <a href="#grid">Grid</a>
    <a href="#tokens">Tokens</a>
  </nav>
</header>

<main class="doc-grid">
  <article class="panel">
    <h1>Semantic Landmarks</h1>
    <p>Every region carries explicit structural meaning for browsers and screen readers.</p>
    <button id="inspectBtn" type="button">Highlight Landmarks</button>
  </article>
  <aside class="panel">
    <h2>Document Outline</h2>
    <ul id="outlineList">
      <li>header — Navigation</li>
      <li>main — Primary Lesson</li>
      <li>aside — Outline Summary</li>
    </ul>
  </aside>
</main>`,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.site-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255,255,255,0.12);
}
nav { display: flex; gap: 16px; }
a { color: #94a3b8; text-decoration: none; }
a:hover { color: #10b981; }
.doc-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
  margin-top: 20px;
}
.panel {
  border: 1px solid rgba(255,255,255,0.12);
  background: #11141b;
  padding: 20px;
}
.panel.is-highlighted {
  border-color: #10b981;
}
button {
  margin-top: 12px;
  background: #10b981;
  color: #052e1c;
  border: 0;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
}`,
      js: `const btn = document.getElementById('inspectBtn');
const panels = document.querySelectorAll('.panel');

btn.addEventListener('click', () => {
  panels.forEach((panel) => panel.classList.toggle('is-highlighted'));
  console.log('Toggled landmark highlight on', panels.length, 'regions');
});`,
    },
    quiz: {
      question: 'Which HTML5 element should wrap the unique central content of a webpage?',
      options: ['<section>', '<main>', '<div class="wrapper">', '<aside>'],
      correctIndex: 1,
      explanation: '<main> identifies the dominant, unique content of the document body and provides a direct skip-to-content landmark.',
    },
  },
  {
    id: 'html-accessible-forms',
    track: 'html',
    moduleNumber: '02',
    title: 'Accessible Forms & Native Validation',
    readMinutes: 8,
    summary: 'Pair explicit <label for> bindings with native constraint attributes (required, minlength, pattern) before adding JavaScript.',
    keyTakeaways: [
      'Every input control must connect to a visible <label> via matching for and id attributes.',
      'Use <fieldset> and <legend> to group related radio buttons or configuration toggles.',
      'Combine input.checkValidity() with custom inline error messages for accessible validation.',
    ],
    syntaxRows: [
      { token: '<label for>', role: 'Programmatic click and screen-reader binding', example: '<label for="email">Email</label>' },
      { token: 'required', role: 'Native constraint requiring non-empty value', example: '<input id="email" type="email" required />' },
      { token: '<fieldset>', role: 'Semantic group container with <legend>', example: '<fieldset><legend>Track</legend>...</fieldset>' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<form id="signupForm" class="form-grid" novalidate>
  <h2>Developer Track Registration</h2>
  <div class="field">
    <label for="devName">Full Name</label>
    <input id="devName" name="devName" type="text" required minlength="2" placeholder="Ada Lovelace" />
  </div>
  <div class="field">
    <label for="devEmail">Work Email</label>
    <input id="devEmail" name="devEmail" type="email" required placeholder="ada@analytical.dev" />
  </div>
  <button type="submit">Validate & Submit</button>
  <p id="formStatus" aria-live="polite"></p>
</form>`,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.form-grid {
  max-width: 420px;
  border: 1px solid rgba(255,255,255,0.12);
  background: #11141b;
  padding: 24px;
  display: grid;
  gap: 16px;
}
h2 { margin: 0; font-size: 18px; }
.field { display: grid; gap: 6px; }
label { font-size: 13px; color: #cbd5e1; }
input {
  background: #0b0d11;
  border: 1px solid rgba(255,255,255,0.18);
  color: #f8fafc;
  padding: 10px 12px;
}
input:focus { outline: 2px solid #10b981; border-color: transparent; }
button {
  background: #10b981;
  color: #052e1c;
  border: 0;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
}
#formStatus { margin: 0; font-size: 13px; color: #34d399; }`,
      js: `const form = document.getElementById('signupForm');
const status = document.getElementById('formStatus');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.checkValidity()) {
    status.style.color = '#f87171';
    status.textContent = 'Please enter a valid name (2+ chars) and email address.';
    console.warn('Validation failed');
    return;
  }
  const data = new FormData(form);
  status.style.color = '#34d399';
  status.textContent = \`Registered \${data.get('devName')} successfully.\`;
  console.log('Form submitted:', Object.fromEntries(data));
});`,
    },
    quiz: {
      question: 'How do you programmatically bind a <label> to an <input> when they are not nested?',
      options: [
        'Match label[name] to input[name]',
        'Match label[for] to input[id]',
        'Place both inside a <span>',
        'Use aria-placeholder on the label',
      ],
      correctIndex: 1,
      explanation: 'Setting the label "for" attribute equal to the input "id" links click activation and assistive announcements.',
    },
  },
  {
    id: 'html-tables-and-data',
    track: 'html',
    moduleNumber: '03',
    title: 'Structured Data Tables',
    readMinutes: 5,
    summary: 'Format comparisons, specs, and schedules using <thead>, <tbody>, <th scope>, and tabular alignment.',
    keyTakeaways: [
      'Use <th scope="col"> and <th scope="row"> so screen readers announce row/column intersections.',
      'Separate header metadata in <thead> from scrollable data records in <tbody>.',
      'Right-align numeric columns and enable font-variant-numeric: tabular-nums.',
    ],
    syntaxRows: [
      { token: '<th scope="col">', role: 'Column header cell binding', example: '<th scope="col">Latency</th>' },
      { token: '<caption>', role: 'Accessible table title', example: '<caption>HTTP Status Codes</caption>' },
      { token: 'tabular-nums', role: 'Fixed-width figure alignment', example: 'font-variant-numeric: tabular-nums;' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<table class="spec-table">
  <caption>Core Web Vitals Thresholds</caption>
  <thead>
    <tr>
      <th scope="col">Metric</th>
      <th scope="col">Target</th>
      <th scope="col" class="num">Budget</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">LCP</th>
      <td>Largest Contentful Paint</td>
      <td class="num">2500 ms</td>
    </tr>
    <tr>
      <th scope="row">INP</th>
      <td>Interaction to Next Paint</td>
      <td class="num">200 ms</td>
    </tr>
    <tr>
      <th scope="row">CLS</th>
      <td>Cumulative Layout Shift</td>
      <td class="num">0.10</td>
    </tr>
  </tbody>
</table>`,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.spec-table {
  width: 100%;
  border-collapse: collapse;
  background: #11141b;
  border: 1px solid rgba(255,255,255,0.12);
}
caption {
  text-align: left;
  font-weight: 600;
  margin-bottom: 12px;
  color: #e2e8f0;
}
th, td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  text-align: left;
  font-size: 14px;
}
thead th {
  color: #94a3b8;
  font-weight: 500;
}
.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-family: monospace;
  color: #34d399;
}`,
      js: `const rows = document.querySelectorAll('.spec-table tbody tr');
console.log('Loaded', rows.length, 'Web Vitals specification rows.');`,
    },
    quiz: {
      question: 'Which attribute clarifies whether a <th> header labels a column or a row?',
      options: ['axis', 'scope', 'headers', 'role-type'],
      correctIndex: 1,
      explanation: 'The scope attribute ("col" or "row") explicitly associates header cells with their corresponding data cells.',
    },
  },
  {
    id: 'css-grid-architecture',
    track: 'css',
    moduleNumber: '04',
    title: 'CSS Grid Architecture & Tracks',
    readMinutes: 9,
    summary: 'Compose crisp two-dimensional editorial layouts using fr units, minmax(), auto-fit, and named grid areas.',
    keyTakeaways: [
      'Use grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)) for fluid zero-breakpoint cards.',
      'Combine hairline 1px gap backgrounds with solid cell surfaces for Swiss architectural grids.',
      'Align asymmetric hero splits with explicit column ratios such as 1.4fr 1fr.',
    ],
    syntaxRows: [
      { token: 'grid-template-columns', role: 'Defines track sizes across the horizontal axis', example: 'grid-template-columns: 1.5fr 1fr;' },
      { token: 'minmax(min, max)', role: 'Clamps track breadth between bounds', example: 'minmax(220px, 1fr)' },
      { token: 'gap: 1px', role: 'Creates architectural hairline grid seams', example: 'background: #222733; gap: 1px;' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<section class="arch-grid">
  <article class="cell span-2">
    <span class="kicker">Module 04 · Grid Architecture</span>
    <h1>Two-Dimensional Precision</h1>
    <p>Hairline 1px grid seams let surfaces breathe without nested boxes.</p>
  </article>
  <article class="cell">
    <h2>1fr Tracks</h2>
    <p>Proportional free-space distribution across available viewport width.</p>
  </article>
  <article class="cell">
    <h2>Subgrid Sync</h2>
    <p>Nested headers and footers snap to parent row baselines.</p>
  </article>
  <article class="cell accent">
    <h2>Live Interactive</h2>
    <p>Edit column ratios in CSS to reshape the grid immediately.</p>
  </article>
</section>`,
      css: `body {
  margin: 0;
  padding: 20px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.arch-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.1);
}
.cell {
  background: #11141b;
  padding: 24px;
}
.span-2 {
  grid-column: span 2;
}
.accent {
  background: #0f1d18;
}
.kicker {
  font-size: 12px;
  color: #34d399;
}
h1, h2 { margin: 8px 0; }
p { margin: 0; color: #94a3b8; line-height: 1.5; font-size: 14px; }`,
      js: `const cells = document.querySelectorAll('.arch-grid .cell');
console.log('Rendered architectural grid with', cells.length, 'cells.');`,
    },
    quiz: {
      question: 'Which CSS Grid function prevents a column from shrinking below 240px while allowing it to grow equally?',
      options: ['clamp(240px, 50%, 1fr)', 'minmax(240px, 1fr)', 'calc(240px + 1fr)', 'fit-content(240px)'],
      correctIndex: 1,
      explanation: 'minmax(240px, 1fr) sets a strict 240px minimum track size and lets the column share remaining space via 1fr.',
    },
  },
  {
    id: 'css-custom-properties',
    track: 'css',
    moduleNumber: '05',
    title: 'Design Tokens & Custom Properties',
    readMinutes: 7,
    summary: 'Centralize surface colors, spacing steps, and accent hues in :root CSS variables that JavaScript can read and mutate live.',
    keyTakeaways: [
      'Declare global tokens on :root using --token-name syntax and consume via var(--token-name, fallback).',
      'Group colors by semantic role (canvas, surface, hairline, accent) rather than raw hue names.',
      'Mutate tokens dynamically via document.documentElement.style.setProperty().',
    ],
    syntaxRows: [
      { token: ':root', role: 'Document-wide custom property scope', example: ':root { --accent: #10b981; }' },
      { token: 'var()', role: 'Resolves token with optional fallback', example: 'color: var(--accent, #fff);' },
      { token: 'setProperty()', role: 'Runtime token mutation in JS', example: "root.style.setProperty('--accent', '#38bdf8')" },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<div class="token-card">
  <h1>Token-Driven Surface</h1>
  <p>Click a swatch to update the live CSS custom property across every component.</p>
  <div class="controls">
    <button type="button" data-color="#10b981">Emerald</button>
    <button type="button" data-color="#38bdf8">Sky</button>
    <button type="button" data-color="#f59e0b">Amber</button>
  </div>
</div>`,
      css: `:root {
  --surface: #11141b;
  --accent: #10b981;
}
body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.token-card {
  background: var(--surface);
  border: 1px solid var(--accent);
  padding: 24px;
  max-width: 440px;
}
h1 { margin: 0 0 8px; color: var(--accent); font-size: 20px; }
p { margin: 0 0 16px; color: #94a3b8; font-size: 14px; }
.controls { display: flex; gap: 10px; }
button {
  background: #1a202c;
  color: #f8fafc;
  border: 1px solid rgba(255,255,255,0.14);
  padding: 8px 14px;
  cursor: pointer;
}
button:hover { border-color: var(--accent); }`,
      js: `const buttons = document.querySelectorAll('button[data-color]');
buttons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const color = btn.dataset.color;
    document.documentElement.style.setProperty('--accent', color);
    console.log('Updated --accent token to', color);
  });
});`,
    },
    quiz: {
      question: 'How do you provide a fallback value if a CSS custom property is undefined?',
      options: [
        'var(--accent || #10b981)',
        'var(--accent, #10b981)',
        'default(--accent, #10b981)',
        'var(--accent ?? #10b981)',
      ],
      correctIndex: 1,
      explanation: 'The second comma-separated argument inside var(--name, fallback) serves as the fallback value.',
    },
  },
  {
    id: 'css-flexbox-alignment',
    track: 'css',
    moduleNumber: '06',
    title: 'Flexbox Navigation & Alignment',
    readMinutes: 6,
    summary: 'Master one-dimensional distribution, shrink prevention, and baseline alignment for navigation bars and toolbars.',
    keyTakeaways: [
      'Use justify-content on the main axis and align-items on the cross axis.',
      'Set flex-shrink: 0 and white-space: nowrap on action buttons so labels never wrap awkwardly.',
      'Prefer gap over fragile child margin hacks.',
    ],
    syntaxRows: [
      { token: 'justify-content', role: 'Distributes items along main axis', example: 'justify-content: space-between;' },
      { token: 'flex-shrink: 0', role: 'Prevents button compression', example: 'flex-shrink: 0; white-space: nowrap;' },
      { token: 'gap', role: 'Uniform spacing between flex siblings', example: 'gap: 16px;' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<header class="topbar">
  <span class="brand">SyntaxGrid</span>
  <nav>
    <a href="#docs">Docs</a>
    <a href="#api">API</a>
    <a href="#guides">Guides</a>
  </nav>
  <button id="toggleAlign" type="button">Switch Alignment</button>
</header>`,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 14px 20px;
  background: #11141b;
  border: 1px solid rgba(255,255,255,0.12);
}
.topbar.centered { justify-content: center; }
.brand { font-weight: 700; white-space: nowrap; }
nav { display: flex; gap: 20px; }
a { color: #94a3b8; text-decoration: none; font-size: 14px; }
a:hover { color: #f8fafc; }
button {
  background: #10b981;
  color: #052e1c;
  border: 0;
  padding: 8px 14px;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
}`,
      js: `const bar = document.querySelector('.topbar');
document.getElementById('toggleAlign').addEventListener('click', () => {
  bar.classList.toggle('centered');
  console.log('Centered alignment:', bar.classList.contains('centered'));
});`,
    },
    quiz: {
      question: 'Which CSS property stops a flex child button from shrinking narrower than its text content?',
      options: ['flex-grow: 0', 'flex-shrink: 0', 'align-self: stretch', 'flex-wrap: nowrap'],
      correctIndex: 1,
      explanation: 'Setting flex-shrink: 0 prevents a flex item from compressing below its base width when space is tight.',
    },
  },
  {
    id: 'js-dom-events',
    track: 'javascript',
    moduleNumber: '07',
    title: 'DOM Selection & Event Delegation',
    readMinutes: 8,
    summary: 'Attach a single listener to a parent container to handle dynamic child interactions cleanly with minimal memory overhead.',
    keyTakeaways: [
      'Use event.target.closest(selector) inside a parent listener to identify the clicked item safely.',
      'Store item identifiers in data-* attributes rather than parsing DOM text.',
      'Event delegation automatically covers elements added dynamically after initial page load.',
    ],
    syntaxRows: [
      { token: 'querySelector', role: 'Returns first Element matching CSS selector', example: "document.querySelector('#board')" },
      { token: 'closest()', role: 'Traverses upward to match interactive target', example: "e.target.closest('button[data-id]')" },
      { token: 'dataset', role: 'Reads data-* attributes as camelCase keys', example: 'btn.dataset.itemId' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<section class="task-panel">
  <div class="row">
    <input id="taskInput" type="text" placeholder="Add engineering task..." />
    <button id="addBtn" type="button">Add Task</button>
  </div>
  <ul id="taskList">
    <li data-done="false"><span>Audit semantic landmarks</span> <button data-action="toggle">Done</button></li>
    <li data-done="false"><span>Verify contrast ratios</span> <button data-action="toggle">Done</button></li>
  </ul>
</section>`,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.task-panel {
  max-width: 460px;
  background: #11141b;
  border: 1px solid rgba(255,255,255,0.12);
  padding: 20px;
}
.row { display: flex; gap: 8px; margin-bottom: 16px; }
input {
  flex: 1;
  background: #0b0d11;
  border: 1px solid rgba(255,255,255,0.16);
  color: #f8fafc;
  padding: 8px 12px;
}
button {
  background: #10b981;
  color: #052e1c;
  border: 0;
  padding: 8px 14px;
  font-weight: 600;
  cursor: pointer;
}
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.08);
}
li[data-done="true"] span { text-decoration: line-through; color: #64748b; }`,
      js: `const list = document.getElementById('taskList');
const input = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');

list.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-action="toggle"]');
  if (!btn) return;
  const item = btn.closest('li');
  const next = item.dataset.done === 'true' ? 'false' : 'true';
  item.dataset.done = next;
  console.log('Task state:', item.querySelector('span').textContent, '->', next);
});

addBtn.addEventListener('click', () => {
  const text = input.value.trim();
  if (!text) return;
  const li = document.createElement('li');
  li.dataset.done = 'false';
  const span = document.createElement('span');
  span.textContent = text;
  const btn = document.createElement('button');
  btn.dataset.action = 'toggle';
  btn.textContent = 'Done';
  li.append(span, btn);
  list.appendChild(li);
  input.value = '';
  console.log('Added task:', text);
});`,
    },
    quiz: {
      question: 'Why is event.target.closest("button") preferred over checking event.target.tagName === "BUTTON"?',
      options: [
        'closest() prevents event bubbling',
        'closest() still matches when a child icon or span inside the button is clicked',
        'tagName is deprecated in ES2025',
        'closest() automatically runs preventDefault()',
      ],
      correctIndex: 1,
      explanation: 'Clicking an icon or <span> inside a <button> sets event.target to that child node; closest("button") finds the enclosing button reliably.',
    },
  },
  {
    id: 'js-async-state',
    track: 'javascript',
    moduleNumber: '08',
    title: 'Async Patterns & State Persistence',
    readMinutes: 9,
    summary: 'Handle asynchronous promises with try/catch error boundaries and persist deterministic state in localStorage.',
    keyTakeaways: [
      'Always wrap await operations in try/catch blocks to handle rejected promises gracefully.',
      'Use JSON.stringify and JSON.parse inside safe wrappers when reading or writing localStorage.',
      'Separate pure state transformation functions from DOM rendering calls.',
    ],
    syntaxRows: [
      { token: 'async / await', role: 'Sequential syntax for Promise resolution', example: 'const res = await fetch(url);' },
      { token: 'localStorage', role: 'Persistent key-value browser storage', example: "localStorage.setItem('prefs', json)" },
      { token: 'try / catch', role: 'Structured runtime exception boundary', example: 'try { ... } catch (err) { ... }' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<div class="async-box">
  <h2>Async Snapshot Simulator</h2>
  <p id="asyncStatus">Ready to simulate async data fetch.</p>
  <button id="loadBtn" type="button">Run Async Task</button>
</div>`,
      css: `body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0b0d11;
  color: #f1f5f9;
}
.async-box {
  max-width: 420px;
  background: #11141b;
  border: 1px solid rgba(255,255,255,0.12);
  padding: 24px;
}
h2 { margin: 0 0 8px; font-size: 18px; }
p { margin: 0 0 16px; color: #94a3b8; font-size: 14px; }
button {
  background: #10b981;
  color: #052e1c;
  border: 0;
  padding: 10px 16px;
  font-weight: 600;
  cursor: pointer;
}
button:disabled { opacity: 0.6; cursor: wait; }`,
      js: `const btn = document.getElementById('loadBtn');
const status = document.getElementById('asyncStatus');

function simulateRequest(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ modules: 14, latencyMs: ms }), ms);
  });
}

btn.addEventListener('click', async () => {
  btn.disabled = true;
  status.textContent = 'Fetching curriculum manifest...';
  try {
    const result = await simulateRequest(450);
    status.textContent = \`Loaded \${result.modules} modules in \${result.latencyMs}ms.\`;
    console.log('Async result:', result);
  } catch (error) {
    status.textContent = 'Request failed.';
    console.error(error);
  } finally {
    btn.disabled = false;
  }
});`,
    },
    quiz: {
      question: 'Which block executes regardless of whether a Promise inside try resolves or rejects?',
      options: ['then()', 'catch()', 'finally()', 'resolve()'],
      correctIndex: 2,
      explanation: 'A finally {} block always runs after try/catch completes, making it ideal for clearing loading or disabled states.',
    },
  },
  {
    id: 'py-lists-dicts',
    track: 'python',
    moduleNumber: '09',
    title: 'Python Lists, Dictionaries & Error Handling',
    readMinutes: 7,
    summary: 'Group ordered items in lists, store named fields in dictionaries, and recover cleanly from invalid values with try/except.',
    keyTakeaways: [
      'Python uses indentation rather than braces to define code blocks.',
      'Use .get() on a dictionary when a key might be missing to avoid KeyError.',
      'Catch specific exception classes like ValueError instead of a bare except clause.',
    ],
    syntaxRows: [
      { token: 'list.append()', role: 'Appends an element to the end of an ordered list', example: 'topics.append("Python")' },
      { token: 'dict.get()', role: 'Safely reads a dictionary key with optional default', example: 'learner.get("city", "Unknown")' },
      { token: 'try / except', role: 'Handles predictable runtime exceptions cleanly', example: 'except ValueError:' },
    ],
    runnableInBrowser: false,
    displayCode: `topics = ["HTML", "CSS"]
topics.append("Python")
learner = {"name": "Avery", "lessons": len(topics)}
print(topics[0])
print(learner["name"], learner.get("lessons"))

def to_number(text):
    try:
        return int(text)
    except ValueError:
        print(f"Not a whole number: {text}")
        return None

print(to_number("42"))
print(to_number("ten"))`,
    sampleLabel: 'Sample output (Python 3)',
    sampleOutput: `HTML
Avery 3
42
Not a whole number: ten
None`,
    localSetupNote: 'a local Python 3 interpreter',
    tryItCode: {
      html: '<main class="card"><h1>Python Reference Snippet</h1><p>Python scripts execute in a local Python 3 runtime.</p></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }',
      js: 'console.log("Run Python locally with python3 script.py");',
    },
    quiz: {
      question: 'Which dictionary method avoids raising a KeyError when a key might be absent?',
      options: ['dict.find()', 'dict.get()', 'dict.fetch()', 'dict.lookup()'],
      correctIndex: 1,
      explanation: 'dict.get(key, default) returns None or your fallback value instead of raising a KeyError.',
    },
  },
  {
    id: 'sql-queries-joins',
    track: 'sql',
    moduleNumber: '10',
    title: 'SQL Filtering, Joins & Aggregation',
    readMinutes: 8,
    summary: 'Combine related tables with INNER JOIN, filter rows with WHERE, and summarize counts per group using GROUP BY.',
    keyTakeaways: [
      'Always use explicit ON join conditions to avoid accidental Cartesian cross joins.',
      'Every non-aggregated column in SELECT must appear in the GROUP BY clause.',
      'Test destructive UPDATE or DELETE filters with a SELECT query first.',
    ],
    syntaxRows: [
      { token: 'INNER JOIN', role: 'Combines rows matching across two tables', example: 'JOIN courses ON learners.course_id = courses.id' },
      { token: 'GROUP BY', role: 'Collapses rows into summary buckets', example: 'GROUP BY city' },
      { token: 'ORDER BY ... DESC', role: 'Sorts output rows highest-first', example: 'ORDER BY total_learners DESC' },
    ],
    runnableInBrowser: false,
    displayCode: `SELECT city, COUNT(*) AS total_learners
FROM learners
WHERE active = 1
GROUP BY city
ORDER BY total_learners DESC;`,
    sampleLabel: 'Result with sample table data',
    sampleOutput: `city  | total_learners
------+---------------
Pune  | 14
Delhi | 9
Tokyo | 6`,
    localSetupNote: 'a SQLite or PostgreSQL database client',
    tryItCode: {
      html: '<main class="card"><h1>SQL Query Lab</h1><p>Run SQL queries inside SQLite or PostgreSQL.</p></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }',
      js: 'console.log("SQL runs on relational engines such as PostgreSQL or SQLite.");',
    },
    quiz: {
      question: 'Which SQL clause groups rows sharing a column value so COUNT(*) computes totals per category?',
      options: ['ORDER BY', 'GROUP BY', 'HAVING', 'DISTINCT'],
      correctIndex: 1,
      explanation: 'GROUP BY collapses rows with matching column values into summary groups for aggregate functions.',
    },
  },
  {
    id: 'react-state-effects',
    track: 'react',
    moduleNumber: '11',
    title: 'React Components, State & Effects',
    readMinutes: 8,
    summary: 'Compose declarative JSX interfaces with props, useState updates, stable list keys, and useEffect synchronization.',
    keyTakeaways: [
      'Treat props as immutable inputs passed downward from parent components.',
      'Use stable item IDs—never array indices—for list keys when items reorder or delete.',
      'List every reactive value read inside useEffect within its dependency array.',
    ],
    syntaxRows: [
      { token: 'useState()', role: 'Declares reactive component state', example: 'const [count, setCount] = useState(0);' },
      { token: 'useEffect()', role: 'Synchronizes side effects after render', example: 'useEffect(() => { ... }, [count]);' },
      { token: 'key={item.id}', role: 'Stabilizes reconciliation across list updates', example: 'items.map(i => <li key={i.id}>{i.name}</li>)' },
    ],
    runnableInBrowser: false,
    displayCode: `function CounterCard({ label }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = \`\${label}: \${count}\`;
  }, [label, count]);

  return (
    <button onClick={() => setCount((c) => c + 1)}>
      {label}: {count}
    </button>
  );
}`,
    sampleLabel: 'What it renders',
    sampleOutput: `<button>Lessons completed: 0</button>
(Each click increments count by 1 and syncs document.title)`,
    localSetupNote: 'a Vite + React project',
    tryItCode: {
      html: '<main class="card"><h1>React Component</h1><p>Compiled via JSX/TSX in Vite.</p></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }',
      js: 'console.log("React components compile via Vite + TypeScript.");',
    },
    quiz: {
      question: 'Why should list items in React use a stable unique ID as their key instead of the array index?',
      options: [
        'Array indices cause syntax errors in JSX',
        'Stable IDs prevent state mixups when items are inserted, deleted, or reordered',
        'Keys are required by HTML5 validation',
        'Index keys disable CSS transitions',
      ],
      correctIndex: 1,
      explanation: 'Using an array index breaks component state identity if the list order changes; stable IDs keep each item tied to its DOM node.',
    },
  },
  {
    id: 'git-workflow-branches',
    track: 'git',
    moduleNumber: '12',
    title: 'Git Staging, Branching & Safe Recovery',
    readMinutes: 6,
    summary: 'Inspect line-by-line diffs before committing, isolate features on branches, and safely reverse shared commits with git revert.',
    keyTakeaways: [
      'Always review git diff before staging so stray debug logs never enter history.',
      'Use git switch -c feature/name to isolate work without disturbing main.',
      'Prefer git revert over git reset on commits already pushed to a shared remote.',
    ],
    syntaxRows: [
      { token: 'git switch -c', role: 'Creates and checks out a new branch', example: 'git switch -c feature/playground' },
      { token: 'git diff', role: 'Shows unstaged line-by-line changes', example: 'git diff src/' },
      { token: 'git revert HEAD', role: 'Creates a new commit undoing the last commit safely', example: 'git revert HEAD' },
    ],
    runnableInBrowser: false,
    displayCode: `git switch -c feature/navigation
git add index.html styles.css
git commit -m "Add architectural grid navigation"
git log --oneline -n 3`,
    sampleLabel: 'Example terminal session',
    sampleOutput: `Switched to a new branch 'feature/navigation'
[feature/navigation 91a4c02] Add architectural grid navigation
 2 files changed, 34 insertions(+)`,
    localSetupNote: 'a local Git repository in your terminal',
    tryItCode: {
      html: '<main class="card"><h1>Git Workflow</h1><p>Version control commands run in your terminal.</p></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }',
      js: 'console.log("Use git status and git diff in your terminal.");',
    },
    quiz: {
      question: 'Which command safely undoes an already-pushed commit on a shared branch by creating a new inverse commit?',
      options: ['git reset --hard', 'git revert HEAD', 'git restore .', 'git clean -fd'],
      correctIndex: 1,
      explanation: 'git revert preserves shared history by appending a new commit that reverses the changes safely.',
    },
  },
  {
    id: 'node-http-fs',
    track: 'node',
    moduleNumber: '13',
    title: 'Node.js Modules, File System & JSON APIs',
    readMinutes: 7,
    summary: 'Build non-blocking server routes with node:http and read files asynchronously using node:fs/promises.',
    keyTakeaways: [
      'Use promise-based node:fs/promises instead of blocking *Sync methods inside request handlers.',
      'Read runtime configuration from process.env and keep secrets out of version control.',
      'Always set Content-Type: application/json when returning JSON API payloads.',
    ],
    syntaxRows: [
      { token: 'node:fs/promises', role: 'Async file system read/write API', example: 'await readFile("README.md", "utf8")' },
      { token: 'node:http', role: 'Built-in HTTP server module', example: 'http.createServer((req, res) => ...)' },
      { token: 'process.env', role: 'Runtime environment variables', example: 'const port = process.env.PORT || 3000;' },
    ],
    runnableInBrowser: false,
    displayCode: `import http from "node:http";

const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "ok", route: req.url }));
}).listen(port);`,
    sampleLabel: 'Sample HTTP response',
    sampleOutput: `HTTP/1.1 200 OK
Content-Type: application/json

{"status":"ok","route":"/api/health"}`,
    localSetupNote: 'Node.js 20+ in your terminal',
    tryItCode: {
      html: '<main class="card"><h1>Node.js HTTP Server</h1><p>Execute with node server.mjs in terminal.</p></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }',
      js: 'console.log("Node.js server code runs outside the browser.");',
    },
    quiz: {
      question: 'Which header should a Node.js endpoint set when returning a JSON string payload?',
      options: [
        'Accept: text/html',
        'Content-Type: application/json',
        'X-Format: json',
        'Cache-Control: json',
      ],
      correctIndex: 1,
      explanation: 'Setting Content-Type: application/json tells HTTP clients and browsers to parse the response body as JSON.',
    },
  },
  {
    id: 'ts-unions-generics',
    track: 'typescript',
    moduleNumber: '14',
    title: 'TypeScript Interfaces, Unions & Generics',
    readMinutes: 8,
    summary: 'Model finite UI states with literal union types and write reusable, type-safe functions using generics.',
    keyTakeaways: [
      'Use literal union types (e.g., "idle" | "loading" | "done") to prevent impossible state combinations.',
      'Prefer narrow interfaces and generics (<T>) over loose any annotations.',
      'Remember static types vanish at runtime; still validate untrusted external API payloads.',
    ],
    syntaxRows: [
      { token: 'interface', role: 'Defines expected object contract shape', example: 'interface Learner { name: string; }' },
      { token: 'type Status = A | B', role: 'Restricts value to exact allowed members', example: 'type State = "idle" | "ready";' },
      { token: '<T>(items: T[])', role: 'Preserves element type through to return value', example: 'function first<T>(arr: T[]): T | undefined' },
    ],
    runnableInBrowser: false,
    displayCode: `type Status = "idle" | "loading" | "done";

interface ModuleProgress<T> {
  status: Status;
  data: T[];
}

function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

const top = firstItem(["HTML5", "CSS3", "TypeScript"]);`,
    sampleLabel: 'TypeScript compiler check (tsc --noEmit)',
    sampleOutput: `0 errors · Inferred return type of firstItem: string | undefined`,
    localSetupNote: 'tsc or tsx in a TypeScript project',
    tryItCode: {
      html: '<main class="card"><h1>TypeScript Types</h1><p>Checked statically with tsc --noEmit.</p></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }',
      js: 'console.log("TypeScript compiles cleanly to standard JavaScript.");',
    },
    quiz: {
      question: 'Which operator combines multiple allowed types into a union type in TypeScript?',
      options: ['&', '|', '&&', '||'],
      correctIndex: 1,
      explanation: 'A single vertical bar (|) forms a union type, allowing a value to match any one of the listed types.',
    },
  },
  {
    id: 'python-datastructures',
    track: 'python',
    moduleNumber: '05',
    title: 'Python Lists, Dictionaries & Sets',
    readMinutes: 7,
    summary: 'Master Python container datatypes for storing, indexing, mutating, and looking up structured data collections efficiently.',
    keyTakeaways: [
      'Lists are ordered, mutable sequences supporting indexing, slicing, and append/pop methods.',
      'Dictionaries store key-value pairs with O(1) average time complexity for lookups.',
      'Sets maintain unique, unordered elements ideal for set membership testing and deduplication.',
    ],
    syntaxRows: [
      { token: 'my_list = [1, 2, 3]', role: 'Mutable ordered sequence', example: 'my_list.append(4)' },
      { token: 'my_dict = {"key": "val"}', role: 'Key-value lookup mapping', example: 'val = my_dict.get("key")' },
      { token: 'my_set = {1, 2, 3}', role: 'Unique unordered collection', example: 'unique_items = set(items)' },
    ],
    runnableInBrowser: false,
    displayCode: `users = ["Ada", "Grace", "Linus"]
users.append("Guido")
roles = {"Ada": "Architect", "Grace": "Admiral"}
print(roles.get("Ada"))
unique_tags = {"python", "sql", "python"}
print(len(unique_tags))`,
    sampleLabel: 'Python 3.12 Interpreter Output',
    sampleOutput: `Architect\n2`,
    localSetupNote: 'python3 script.py',
    tryItCode: {
      html: '<main class="card"><h1>Python Collections</h1></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; }',
      js: 'console.log("Python collections.");',
    },
    quiz: {
      question: 'Which Python datatype stores unordered unique elements with fast membership testing?',
      options: ['list', 'tuple', 'set', 'dict'],
      correctIndex: 2,
      explanation: 'A set is an unordered collection of unique elements optimized for membership tests.',
    },
  },
  {
    id: 'sql-joins-mastery',
    track: 'sql',
    moduleNumber: '09',
    title: 'SQL Joins: INNER, LEFT & RIGHT JOIN',
    readMinutes: 7,
    summary: 'Combine rows from multiple relational tables using primary and foreign key relationships with INNER and OUTER joins.',
    keyTakeaways: [
      'INNER JOIN returns only rows with matching values in both tables.',
      'LEFT JOIN preserves all rows from the left table even if no match exists on the right.',
      'Always qualify column names with table aliases when joining tables to prevent ambiguity.',
    ],
    syntaxRows: [
      { token: 'INNER JOIN', role: 'Matches records present in both tables', example: 'FROM learners JOIN courses ON ...' },
      { token: 'LEFT JOIN', role: 'Keeps all left rows, filling nulls if unmatched', example: 'FROM authors LEFT JOIN books ON ...' },
      { token: 'ON table.id = foreign_id', role: 'Join predicate condition', example: 'ON learners.course_id = courses.id' },
    ],
    runnableInBrowser: false,
    displayCode: `SELECT learners.name, courses.title
FROM learners
INNER JOIN courses ON learners.course_id = courses.id
WHERE courses.category = 'Database';`,
    sampleLabel: 'SQLite / PostgreSQL Query Result',
    sampleOutput: `name          | title
-----------------------------------------
Ada Lovelace  | SQL Queries & Modeling
Grace Hopper  | SQL Queries & Modeling`,
    localSetupNote: 'sqlite3 db.sqlite < query.sql',
    tryItCode: {
      html: '<main class="card"><h1>SQL Joins</h1></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; }',
      js: 'console.log("SQL joins.");',
    },
    quiz: {
      question: 'Which join type returns all records from the left table and matched records from the right table?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'FULL JOIN'],
      correctIndex: 1,
      explanation: 'A LEFT JOIN returns all rows from the left table, with NULLs for right-table columns where no match is found.',
    },
  },
  {
    id: 'react-state-forms',
    track: 'react',
    moduleNumber: '11',
    title: 'React State Hooks & Form Handling',
    readMinutes: 8,
    summary: 'Manage reactive component state with useState and handle controlled form inputs with clean event handlers.',
    keyTakeaways: [
      'useState returns a state value and a setter function to schedule re-renders.',
      'Controlled components tie input value directly to component state for instant validation.',
      'Never mutate state objects or arrays directly; always pass a new copy or derived value to the setter.',
    ],
    syntaxRows: [
      { token: 'const [val, setVal] = useState(initial)', role: 'Declares reactive state variable', example: 'const [query, setQuery] = useState("")' },
      { token: 'onChange={(e) => setVal(e.target.value)}', role: 'Captures input changes', example: '<input value={query} onChange={...} />' },
      { token: 'onSubmit={handleSubmit}', role: 'Intercepts form submission', example: '<form onSubmit={handleSubmit}>' },
    ],
    runnableInBrowser: false,
    displayCode: `import { useState } from 'react';

export function SearchBox() {
  const [query, setQuery] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); alert(query); }}>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <button type="submit">Submit</button>
    </form>
  );
}`,
    sampleLabel: 'React 19 Virtual DOM Execution',
    sampleOutput: `Rendered SearchBox with controlled query state`,
    localSetupNote: 'npm run dev (Vite + React 19)',
    tryItCode: {
      html: '<main class="card"><h1>React State</h1></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; }',
      js: 'console.log("React state hooks.");',
    },
    quiz: {
      question: 'What does the useState hook return?',
      options: ['A single immutable value', 'An array containing the current state value and a state setter function', 'A DOM element reference', 'A Redux store'],
      correctIndex: 1,
      explanation: 'useState returns a stateful value and a function to update it.',
    },
  },
  {
    id: 'git-branching-workflows',
    track: 'git',
    moduleNumber: '12',
    title: 'Git Branching, Merging & Conflicts',
    readMinutes: 7,
    summary: 'Isolate feature work on dedicated branches and resolve merge conflicts cleanly when divergent histories collide.',
    keyTakeaways: [
      'Create and switch branches instantly using git checkout -b feature or git switch -c feature.',
      'Merge completed feature branches back into main using git merge feature.',
      'When identical lines differ, Git marks conflict blocks (<<<<<<< ======= >>>>>>>) for manual resolution.',
    ],
    syntaxRows: [
      { token: 'git switch -c feature', role: 'Creates and switches to new branch', example: 'git switch -c fix-grid' },
      { token: 'git merge feature', role: 'Merges feature branch into current branch', example: 'git merge fix-grid' },
      { token: 'git status', role: 'Inspects unstaged changes and merge conflicts', example: 'git status' },
    ],
    runnableInBrowser: false,
    displayCode: `# Create and switch to feature branch
git switch -c feature/grid-tokens

# Stage and commit changes
git add .
git commit -m "feat: add CSS grid token variables"

# Switch back and merge
git switch main
git merge feature/grid-tokens`,
    sampleLabel: 'Git Terminal Output',
    sampleOutput: `Switched to a new branch 'feature/grid-tokens'\nUpdating 1b2c3d4..5e6f7a8\nFast-forward`,
    localSetupNote: 'git status / git log --oneline',
    tryItCode: {
      html: '<main class="card"><h1>Git Workflow</h1></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; }',
      js: 'console.log("Git branching.");',
    },
    quiz: {
      question: 'Which command creates and switches to a new Git branch simultaneously?',
      options: ['git branch feature', 'git switch -c feature', 'git checkout main', 'git merge feature'],
      correctIndex: 1,
      explanation: 'git switch -c (or git checkout -b) creates a new branch and immediately checks it out.',
    },
  },
  {
    id: 'node-fs-api',
    track: 'node',
    moduleNumber: '13',
    title: 'Node.js File System & Path Modules',
    readMinutes: 7,
    summary: 'Interact with the operating system file system asynchronously using node:fs/promises and construct cross-platform paths with node:path.',
    keyTakeaways: [
      'Import built-in modules with the node: protocol prefix (e.g., import fs from "node:fs/promises").',
      'Use fs.readFile and fs.writeFile with async/await for non-blocking I/O operations.',
      'Use path.join and path.resolve to handle Windows and POSIX path separators safely.',
    ],
    syntaxRows: [
      { token: 'import fs from "node:fs/promises"', role: 'Promise-based file system methods', example: 'const data = await fs.readFile("config.json", "utf8");' },
      { token: 'import path from "node:path"', role: 'Cross-platform path helper utilities', example: 'const filePath = path.join(__dirname, "data");' },
      { token: 'await fs.writeFile(path, data)', role: 'Saves file contents asynchronously', example: 'await fs.writeFile("out.txt", "Hello");' },
    ],
    runnableInBrowser: false,
    displayCode: `import fs from 'node:fs/promises';
import path from 'node:path';

async function readConfig() {
  const filePath = path.resolve('package.json');
  const raw = await fs.readFile(filePath, 'utf8');
  const pkg = JSON.parse(raw);
  console.log("App name:", pkg.name);
}

readConfig();`,
    sampleLabel: 'Node.js v22 Terminal Execution',
    sampleOutput: `App name: syntaxgrid`,
    localSetupNote: 'node --experimental-strip-types script.ts or tsx script.ts',
    tryItCode: {
      html: '<main class="card"><h1>Node.js FS</h1></main>',
      css: 'body { padding: 24px; background: #0b0d11; color: #f1f5f9; }',
      js: 'console.log("Node.js filesystem.");',
    },
    quiz: {
      question: 'Which protocol prefix is recommended when importing built-in Node.js modules in ES modules?',
      options: ['node:', 'npm:', 'sys:', 'fs:'],
      correctIndex: 0,
      explanation: 'The node: prefix explicitly indicates that an imported module is a built-in Node.js core module.',
    },
    challenge: {
      prompt: 'Read config.json from the virtual filesystem and log its port value using console.log.',
      hint: "Call await fs.readFile('config.json', 'utf8'), parse it with JSON.parse, and log pkg.port.",
      checkLabel: 'Verify fs.readFile usage',
      requiredPatterns: ['readFile', 'console.log'],
    },
  },
  {
    id: 'html-media-svg-canvas',
    track: 'html',
    moduleNumber: '15',
    title: 'HTML5 Media, Inline SVG & Canvas',
    readMinutes: 7,
    summary: 'Embed crisp scalable vector graphics (<svg>), native media controls (<video>, <audio>), and pixel drawing surfaces (<canvas>) without plugins.',
    keyTakeaways: [
      'Inline <svg> elements scale infinitely at any DPI and inherit CSS fill/stroke tokens cleanly.',
      'Always include a viewBox attribute on <svg> so vector artwork resizes proportionally.',
      'Provide fallback text inside <canvas> and accessible aria-label attributes for screen readers.',
    ],
    syntaxRows: [
      { token: '<svg viewBox="0 0 120 80">', role: 'Scalable coordinate canvas', example: '<rect x="10" y="10" width="40" height="40" />' },
      { token: '<figure> / <figcaption>', role: 'Self-contained media with caption', example: '<figure><svg>...</svg><figcaption>Grid</figcaption></figure>' },
      { token: '<canvas width height>', role: '2D raster drawing buffer', example: '<canvas id="chart" width="320" height="140"></canvas>' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<figure class="media-card">
  <svg viewBox="0 0 240 100" role="img" aria-label="Geometric step bars">
    <rect x="16" y="50" width="40" height="36" fill="#1e293b" />
    <rect x="72" y="34" width="40" height="52" fill="#059669" />
    <rect x="128" y="18" width="40" height="68" fill="#10b981" />
    <rect x="184" y="8" width="40" height="78" fill="#34d399" />
  </svg>
  <figcaption>Inline SVG bar geometry scales cleanly across displays.</figcaption>
</figure>`,
      css: `body { margin: 0; padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.media-card { margin: 0; border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 20px; max-width: 360px; }
svg { width: 100%; height: auto; display: block; background: #07090d; border: 1px solid rgba(255,255,255,0.08); }
figcaption { margin-top: 12px; font-size: 13px; color: #94a3b8; }`,
      js: `const bars = document.querySelectorAll('svg rect');
console.log('Rendered SVG shapes:', bars.length);`,
    },
    challenge: {
      prompt: 'Add a 5th <rect> bar or inspect the SVG viewBox inside the HTML markup.',
      hint: 'Keep <svg viewBox="..."> and <figcaption> inside <figure>.',
      checkLabel: 'Verify SVG & Figure markup',
      requiredPatterns: ['<svg', 'viewBox', '<figcaption'],
    },
    quiz: {
      question: 'Which <svg> attribute defines the internal coordinate system so graphics scale cleanly?',
      options: ['coords', 'viewBox', 'aspect', 'grid'],
      correctIndex: 1,
      explanation: 'viewBox="minX minY width height" establishes the internal SVG coordinate frame for responsive scaling.',
    },
  },
  {
    id: 'html-interactive-dialog',
    track: 'html',
    moduleNumber: '16',
    title: 'Native Dialogs, Details & Popovers',
    readMinutes: 6,
    summary: 'Build accessible modal dialogs (<dialog>) and disclosure accordions (<details>/<summary>) using built-in HTML5 browser primitives.',
    keyTakeaways: [
      'Calling dialog.showModal() places a native top-layer modal with automatic Escape key closing and ::backdrop styling.',
      'Native <details> and <summary> create keyboard-accessible accordions without a single line of JavaScript.',
      'Return focus cleanly to the triggering button when closing custom overlays.',
    ],
    syntaxRows: [
      { token: 'dialog.showModal()', role: 'Opens modal in browser top layer', example: 'document.getElementById("dlg").showModal()' },
      { token: 'dialog::backdrop', role: 'Styles backdrop behind open modal', example: 'dialog::backdrop { background: rgba(0,0,0,0.75); }' },
      { token: '<details open>', role: 'Native expandable accordion', example: '<details><summary>Spec</summary>Body</details>' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<div class="stack">
  <details open>
    <summary>HTML5 Native Disclosure Widget</summary>
    <p>Works with keyboard Enter/Space and screen readers automatically.</p>
  </details>
  <button id="openBtn" type="button">Open Native Dialog</button>
  <dialog id="specDialog">
    <h2>HTML5 Dialog API</h2>
    <p>Press Escape or click Close to dismiss.</p>
    <button id="closeBtn" type="button">Close</button>
  </dialog>
</div>`,
      css: `body { margin: 0; padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.stack { display: grid; gap: 16px; max-width: 400px; }
details { border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 14px; }
summary { cursor: pointer; font-weight: 600; color: #34d399; }
button { background: #10b981; color: #052e1c; border: 0; padding: 10px 16px; font-weight: 600; cursor: pointer; justify-self: start; }
dialog { border: 1px solid rgba(255,255,255,0.18); background: #11141b; color: #f1f5f9; padding: 24px; max-width: 340px; }
dialog::backdrop { background: rgba(0, 0, 0, 0.72); }`,
      js: `const dlg = document.getElementById('specDialog');
document.getElementById('openBtn').addEventListener('click', () => {
  dlg.showModal();
  console.log('Dialog opened via showModal()');
});
document.getElementById('closeBtn').addEventListener('click', () => dlg.close());`,
    },
    challenge: {
      prompt: 'Wire a native <dialog> using showModal() and include a <details> disclosure element.',
      hint: 'Ensure both <details> and dlg.showModal() exist in your example.',
      checkLabel: 'Verify Native Interactive HTML',
      requiredPatterns: ['<dialog', '<details', 'showModal'],
    },
    quiz: {
      question: 'Which JavaScript method opens an HTML <dialog> with a modal backdrop and Escape key handling?',
      options: ['dialog.open()', 'dialog.showModal()', 'dialog.popup()', 'dialog.activate()'],
      correctIndex: 1,
      explanation: 'showModal() opens the <dialog> as a modal in the browser top layer with ::backdrop and Escape handling.',
    },
  },
  {
    id: 'html-meta-seo',
    track: 'html',
    moduleNumber: '17',
    title: 'HTML Head Metadata, SEO & OpenGraph',
    readMinutes: 6,
    summary: 'Configure document titles, viewport rules, meta descriptions, canonical links, and social share cards inside the <head> element.',
    keyTakeaways: [
      'Include <meta name="viewport" content="width=device-width, initial-scale=1.0"> for proper mobile rendering.',
      'Write unique descriptive <title> (50-60 chars) and <meta name="description"> tags for search engines.',
      'Use OpenGraph (og:title, og:description, og:type) so shared links render rich previews.',
    ],
    syntaxRows: [
      { token: '<meta charset="UTF-8" />', role: 'Sets Unicode UTF-8 encoding', example: '<meta charset="UTF-8" />' },
      { token: '<meta name="description">', role: 'Search engine snippet summary', example: '<meta name="description" content="Learn HTML5" />' },
      { token: '<meta property="og:title">', role: 'Social share card headline', example: '<meta property="og:title" content="SyntaxGrid" />' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SyntaxGrid Metadata Spec</title>
  <meta name="description" content="Structured web engineering guide." />
  <meta property="og:title" content="SyntaxGrid Metadata Spec" />
</head>
<body>
  <main class="box">
    <h1>Head Metadata Inspector</h1>
    <p id="metaOut">Inspecting document head tags...</p>
  </main>
</body>
</html>`,
      css: `body { margin: 0; padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.box { border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 20px; max-width: 440px; }
p { color: #34d399; font-family: monospace; font-size: 13px; }`,
      js: `const desc = document.querySelector('meta[name="description"]')?.getAttribute('content');
document.getElementById('metaOut').textContent = 'Description: ' + desc;
console.log('Page title:', document.title);`,
    },
    challenge: {
      prompt: 'Update the <meta name="description"> content and run inline to verify it updates in the preview.',
      hint: 'Edit the content="..." attribute inside <meta name="description">.',
      checkLabel: 'Verify Head Metadata',
      requiredPatterns: ['<meta name="description"', 'og:title'],
    },
    quiz: {
      question: 'Which HTML element prevents mobile browsers from zooming out desktop pages to a tiny virtual viewport?',
      options: ['<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', '<link rel="canonical">', '<base href="/">'],
      correctIndex: 1,
      explanation: 'Setting width=device-width and initial-scale=1.0 instructs mobile browsers to match CSS pixels to the device viewport.',
    },
  },
  {
    id: 'css-responsive-media-clamp',
    track: 'css',
    moduleNumber: '18',
    title: 'Responsive Breakpoints, Media & clamp()',
    readMinutes: 7,
    summary: 'Adapt layouts across phone, tablet, and desktop widths using mobile-first @media queries and fluid clamp() expressions.',
    keyTakeaways: [
      'Write mobile-first base rules first, then progressively layer @media (min-width: ...) breakpoints.',
      'Use clamp(min, preferred, max) to scale font sizes and spacing fluidly without awkward jumps.',
      'Prefer modern range syntax or rem-based breakpoints over rigid pixel assumptions.',
    ],
    syntaxRows: [
      { token: '@media (min-width: 768px)', role: 'Applies styles at tablet widths and above', example: '@media (min-width: 768px) { .grid { grid-template-columns: 1fr 1fr; } }' },
      { token: 'clamp(min, val, max)', role: 'Fluid bounded value calculation', example: 'font-size: clamp(1.25rem, 3vw, 2.25rem);' },
      { token: 'minmax(220px, 1fr)', role: 'Responsive auto-fit grid columns', example: 'grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<section class="responsive-wrap">
  <h1 class="fluid-heading">Fluid & Responsive Grid</h1>
  <div class="cards">
    <div class="tile">Cell 01</div>
    <div class="tile">Cell 02</div>
    <div class="tile">Cell 03</div>
  </div>
</section>`,
      css: `body { margin: 0; padding: 20px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.fluid-heading { font-size: clamp(1.25rem, 4vw, 2.25rem); margin: 0 0 16px; color: #34d399; }
.cards { display: grid; gap: 12px; grid-template-columns: 1fr; }
@media (min-width: 520px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
.tile { border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 20px; font-weight: 600; }`,
      js: `console.log('Preview width:', window.innerWidth + 'px');`,
    },
    challenge: {
      prompt: 'Use clamp() on the heading and a @media breakpoint for multi-column layout.',
      hint: 'Verify both clamp( and @media are present in styles.css.',
      checkLabel: 'Verify Responsive CSS',
      requiredPatterns: ['clamp(', '@media'],
    },
    quiz: {
      question: 'In CSS, what does the middle argument of clamp(1rem, 2.5vw, 2rem) represent?',
      options: ['Fallback font family', 'Preferred fluid value used between min and max bounds', 'Line height multiplier', 'Grid column count'],
      correctIndex: 1,
      explanation: 'clamp(min, preferred, max) uses the preferred value whenever it falls strictly between the min and max boundaries.',
    },
  },
  {
    id: 'css-transitions-keyframes',
    track: 'css',
    moduleNumber: '19',
    title: 'CSS Transitions, Keyframes & Reduced Motion',
    readMinutes: 7,
    summary: 'Animate transforms and opacity smoothly at 60fps while respecting user prefers-reduced-motion accessibility settings.',
    keyTakeaways: [
      'Animate compositor properties (transform, opacity) rather than layout properties (width, top, margin).',
      'Use transition with cubic-bezier curves for interactive hover/focus states under 200ms.',
      'Always honor @media (prefers-reduced-motion: reduce) to disable non-essential motion.',
    ],
    syntaxRows: [
      { token: 'transition', role: 'Smoothly interpolates state changes', example: 'transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);' },
      { token: '@keyframes', role: 'Defines multi-step animation frames', example: '@keyframes slideIn { from { opacity: 0; } to { opacity: 1; } }' },
      { token: 'prefers-reduced-motion', role: 'Accessibility motion safeguard', example: '@media (prefers-reduced-motion: reduce) { * { animation: none; } }' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<div class="motion-stage">
  <button id="pulseCard" type="button" class="card-btn">Hover or Click to Animate</button>
</div>`,
      css: `body { margin: 0; padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.card-btn {
  border: 1px solid rgba(16, 185, 129, 0.4);
  background: #11141b;
  color: #f8fafc;
  padding: 18px 24px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease;
}
.card-btn:hover { transform: translateY(-3px); border-color: #10b981; }
.card-btn.shifted { transform: translateX(24px); }
@media (prefers-reduced-motion: reduce) {
  .card-btn { transition: none; }
}`,
      js: `const btn = document.getElementById('pulseCard');
btn.addEventListener('click', () => {
  btn.classList.toggle('shifted');
  console.log('Shifted state:', btn.classList.contains('shifted'));
});`,
    },
    challenge: {
      prompt: 'Ensure smooth transitions use transform/opacity and include a prefers-reduced-motion guard.',
      hint: 'Check styles.css for transition: and prefers-reduced-motion.',
      checkLabel: 'Verify Compositor Motion',
      requiredPatterns: ['transition:', 'prefers-reduced-motion'],
    },
    quiz: {
      question: 'Which CSS properties animate purely on the GPU compositor without triggering expensive layout recalculations?',
      options: ['width and height', 'margin and padding', 'transform and opacity', 'top and left'],
      correctIndex: 2,
      explanation: 'transform and opacity avoid layout and paint steps in modern browsers, delivering smooth animations.',
    },
  },
  {
    id: 'js-array-methods',
    track: 'javascript',
    moduleNumber: '20',
    title: 'JavaScript Array Methods: map, filter & reduce',
    readMinutes: 8,
    summary: 'Transform, filter, and aggregate collections without mutating original arrays using modern functional JavaScript methods.',
    keyTakeaways: [
      'Array.map() transforms every element into a new array of identical length.',
      'Array.filter() keeps only items whose predicate function returns true.',
      'Array.reduce() folds an array into a single number, object, or summary value.',
    ],
    syntaxRows: [
      { token: '.map(fn)', role: 'Transforms each item immutably', example: 'prices.map(p => p * 1.1)' },
      { token: '.filter(pred)', role: 'Selects matching elements', example: 'users.filter(u => u.active)' },
      { token: '.reduce(fn, init)', role: 'Aggregates array into single result', example: 'nums.reduce((a, b) => a + b, 0)' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<div class="panel">
  <h2>Score Pipeline</h2>
  <button id="runPipe" type="button">Compute Passed Average</button>
  <p id="out">Click to evaluate [92, 65, 88, 95, 71]</p>
</div>`,
      css: `body { margin: 0; padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.panel { border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 20px; max-width: 420px; }
button { background: #10b981; color: #052e1c; border: 0; padding: 10px 16px; font-weight: 600; cursor: pointer; }
p { color: #34d399; font-family: monospace; margin-top: 12px; }`,
      js: `const scores = [92, 65, 88, 95, 71];
document.getElementById('runPipe').addEventListener('click', () => {
  const passed = scores.filter((s) => s >= 80);
  const total = passed.reduce((sum, s) => sum + s, 0);
  const avg = (total / passed.length).toFixed(1);
  document.getElementById('out').textContent = 'Passed: ' + passed.join(', ') + ' | Avg: ' + avg;
  console.log({ passed, avg });
});`,
    },
    challenge: {
      prompt: 'Use both .filter() and .reduce() in app.js to aggregate the scores array.',
      hint: 'Check app.js for .filter( and .reduce(.',
      checkLabel: 'Verify Functional Pipeline',
      requiredPatterns: ['.filter(', '.reduce('],
    },
    quiz: {
      question: 'Which Array method returns a new array containing only elements that pass a boolean test?',
      options: ['forEach()', 'reduce()', 'filter()', 'findIndex()'],
      correctIndex: 2,
      explanation: 'filter() returns a shallow new array containing only items for which the callback returned true.',
    },
  },
  {
    id: 'js-classes-error-handling',
    track: 'javascript',
    moduleNumber: '21',
    title: 'ES6 Classes, Destructuring & Error Handling',
    readMinutes: 7,
    summary: 'Encapsulate domain objects with ES6 classes, extract fields cleanly via destructuring, and handle runtime errors with try/catch/finally.',
    keyTakeaways: [
      'Use object and array destructuring to extract nested values concisely with default fallbacks.',
      'Throw explicit Error instances on invalid inputs rather than returning ambiguous undefined values.',
      'Wrap fallible parsing or network logic inside try/catch blocks and recover gracefully.',
    ],
    syntaxRows: [
      { token: 'const { name, role = "Dev" } = user', role: 'Object destructuring with default', example: 'const { title } = lesson;' },
      { token: 'class Tracker { ... }', role: 'ES6 class blueprint', example: 'constructor(name) { this.name = name; }' },
      { token: 'try { ... } catch (err) { ... }', role: 'Structured exception handling', example: 'JSON.parse(rawInput)' },
    ],
    runnableInBrowser: true,
    tryItCode: {
      html: `<div class="box">
  <input id="jsonInput" value='{"track":"JavaScript","hours":4}' />
  <button id="parseBtn" type="button">Parse Config Safely</button>
  <pre id="parseOut">Ready</pre>
</div>`,
      css: `body { margin: 0; padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.box { display: grid; gap: 10px; max-width: 420px; border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 20px; }
input { background: #0b0d11; color: #f8fafc; border: 1px solid rgba(255,255,255,0.16); padding: 8px 10px; font-family: monospace; }
button { background: #10b981; color: #052e1c; border: 0; padding: 10px 14px; font-weight: 600; cursor: pointer; }
pre { margin: 0; color: #94a3b8; font-size: 12px; }`,
      js: `class TrackConfig {
  constructor({ track, hours = 1 }) {
    if (!track) throw new Error('Track name is required');
    this.track = track;
    this.hours = hours;
  }
}
document.getElementById('parseBtn').addEventListener('click', () => {
  const out = document.getElementById('parseOut');
  try {
    const raw = JSON.parse(document.getElementById('jsonInput').value);
    const cfg = new TrackConfig(raw);
    out.textContent = 'Valid: ' + cfg.track + ' (' + cfg.hours + 'h)';
    console.log('Parsed config:', cfg);
  } catch (err) {
    out.textContent = 'Error: ' + err.message;
    console.error(err.message);
  }
});`,
    },
    challenge: {
      prompt: 'Validate the parsed JSON inside a try/catch block and instantiate a class.',
      hint: 'Verify class, try {, and catch exist in app.js.',
      checkLabel: 'Verify Try/Catch & Class',
      requiredPatterns: ['class ', 'try {', 'catch'],
    },
    quiz: {
      question: 'What runs regardless of whether an exception was thrown inside a try block?',
      options: ['catch', 'else', 'finally', 'throw'],
      correctIndex: 2,
      explanation: 'A finally block executes after try and catch finish, making it ideal for cleanup.',
    },
  },
  {
    id: 'py-functions-oop',
    track: 'python',
    moduleNumber: '22',
    title: 'Python Functions, Comprehensions & Lambdas',
    readMinutes: 7,
    summary: 'Write reusable Python functions with default parameters, transform lists concisely with list comprehensions, and combine built-ins like sorted() and sum().',
    keyTakeaways: [
      'Define reusable functions with def name(arg=default): and return structured results.',
      'List comprehensions ([expr for x in seq if cond]) replace verbose append loops cleanly.',
      'Built-in sum(), len(), min(), max(), and sorted() handle sequence analytics in one line.',
    ],
    syntaxRows: [
      { token: 'def fn(x, factor=2):', role: 'Function with default parameter', example: 'return x * factor' },
      { token: '[x * x for x in nums if x > 0]', role: 'Filtered list comprehension', example: 'even_sq = [n*n for n in range(6) if n % 2 == 0]' },
      { token: 'sum(seq) / len(seq)', role: 'Aggregate arithmetic average', example: 'avg = sum(scores) / len(scores)' },
    ],
    runnableInBrowser: false,
    displayCode: `def compute_average(scores):
    passed = [s for s in scores if s >= 80]
    return sum(passed) / len(passed)

results = [74, 88, 92, 95, 68]
avg = compute_average(results)
print(f"Passed average: {avg}")
print("Sorted top:", sorted(results)[-2:])`,
    sampleLabel: 'Python 3.12 Live Interpreter',
    sampleOutput: `Passed average: 91.66666666666667\nSorted top: [92, 95]`,
    localSetupNote: 'In-browser Python 3 runtime',
    challenge: {
      prompt: 'Define a function with def, use a list comprehension, and print the computed output.',
      hint: 'Keep def, a comprehension [ ... for ... in ... ], and print(...) in your script.',
      checkLabel: 'Verify Python Function & Comprehension',
      requiredPatterns: ['def ', 'for ', 'print('],
      minOutputLines: 1,
    },
    quiz: {
      question: 'What does [x * 2 for x in range(3)] evaluate to in Python?',
      options: ['[0, 2, 4]', '[2, 4, 6]', '[1, 2, 3]', '(0, 2, 4)'],
      correctIndex: 0,
      explanation: 'range(3) produces 0, 1, 2; multiplying each element by 2 gives [0, 2, 4].',
    },
  },
  {
    id: 'sql-subqueries-case',
    track: 'sql',
    moduleNumber: '23',
    title: 'SQL Subqueries, HAVING & CASE Expressions',
    readMinutes: 8,
    summary: 'Compute conditional labels with CASE, filter aggregated groups with HAVING, and nest scalar or table subqueries cleanly.',
    keyTakeaways: [
      'WHERE filters individual rows before grouping; HAVING filters summary groups after GROUP BY.',
      'CASE WHEN ... THEN ... ELSE ... END computes derived classification columns inside SELECT.',
      'Subqueries let you compare each row against an aggregate benchmark such as AVG(score).',
    ],
    syntaxRows: [
      { token: 'CASE WHEN ... END', role: 'Conditional derived column', example: "CASE WHEN score >= 95 THEN 'Honors' ELSE 'Pass' END" },
      { token: 'HAVING COUNT(*) >= 1', role: 'Post-aggregation group filter', example: 'GROUP BY city HAVING COUNT(*) >= 1' },
      { token: '(SELECT AVG(score) FROM ...)', role: 'Scalar benchmark subquery', example: 'WHERE score > (SELECT AVG(score) FROM enrollments)' },
    ],
    runnableInBrowser: false,
    displayCode: `SELECT
  learners.name,
  enrollments.score,
  CASE
    WHEN enrollments.score >= 97 THEN 'Distinction'
    ELSE 'Completed'
  END AS standing
FROM enrollments
INNER JOIN learners ON enrollments.learner_id = learners.id
WHERE enrollments.score >= (SELECT AVG(score) FROM enrollments)
ORDER BY enrollments.score DESC;`,
    sampleLabel: 'SQLite Live Query Result',
    sampleOutput: `name              | score | standing
-----------------------------------------
Tim Berners-Lee   | 100   | Distinction
Ada Lovelace      | 98    | Distinction
Margaret Hamilton | 97    | Distinction`,
    localSetupNote: 'In-browser SQLite WASM database (courses, learners, enrollments)',
    challenge: {
      prompt: 'Run a SQL query using CASE WHEN and a subquery (SELECT AVG(...)) against enrollments.',
      hint: 'Click Run SQL to query the pre-seeded learners and enrollments tables.',
      checkLabel: 'Verify SQL CASE & Subquery',
      requiredPatterns: ['CASE', 'SELECT'],
      minOutputLines: 1,
    },
    quiz: {
      question: 'Which SQL clause filters groups created by GROUP BY based on an aggregate like COUNT(*)?',
      options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
      correctIndex: 1,
      explanation: 'HAVING evaluates aggregate predicates after GROUP BY, whereas WHERE filters individual rows prior to grouping.',
    },
  },
  {
    id: 'react-lists-conditional',
    track: 'react',
    moduleNumber: '24',
    title: 'React Lists, Keys & Conditional Rendering',
    readMinutes: 7,
    summary: 'Render dynamic collections with array .map() and stable key props while toggling filtered states conditionally.',
    keyTakeaways: [
      'Pass a stable unique key prop (such as item.id) on the outermost element returned inside .map().',
      'Use ternary expressions or short-circuit && to show empty or filtered states cleanly.',
      'Derive filtered arrays during render rather than duplicating filtered state with extra hooks.',
    ],
    syntaxRows: [
      { token: 'items.map(x => <li key={x.id}>)', role: 'Keyed list projection', example: '{tracks.map(t => <li key={t.id}>{t.name}</li>)}' },
      { token: 'cond ? <A /> : <B />', role: 'Branching conditional JSX', example: '{items.length === 0 ? <p>Empty</p> : <List />}' },
      { token: 'cond && <Banner />', role: 'Conditional presence rendering', example: '{showTip && <p>Saved!</p>}' },
    ],
    runnableInBrowser: false,
    displayCode: `import { useState } from 'react';

export function TrackChecklist() {
  const [onlyDone, setOnlyDone] = useState(false);
  const [items, setItems] = useState([
    { id: 'h1', name: 'Semantic HTML', done: true },
    { id: 'c1', name: 'CSS Grid', done: false },
    { id: 'j1', name: 'Event Delegation', done: true },
  ]);

  const visible = onlyDone ? items.filter((i) => i.done) : items;

  return (
    <div style={{ border: '1px solid #334155', padding: '16px' }}>
      <button onClick={() => setOnlyDone(!onlyDone)}>
        {onlyDone ? 'Show All' : 'Show Completed Only'}
      </button>
      <ul>
        {visible.map((item) => (
          <li key={item.id}>{item.name} — {item.done ? 'Done' : 'Pending'}</li>
        ))}
      </ul>
    </div>
  );
}`,
    sampleLabel: 'Live React Hooks Preview',
    sampleOutput: `Interactive toggle button + dynamic keyed list`,
    localSetupNote: 'In-browser React JSX + Hooks Runtime',
    challenge: {
      prompt: 'Render a keyed list using .map() and toggle filter state using useState.',
      hint: 'Check that both .map( and useState( are used cleanly in your component.',
      checkLabel: 'Verify React List & State',
      requiredPatterns: ['.map(', 'useState('],
    },
    quiz: {
      question: 'Why does React require a unique key prop on list items rendered inside .map()?',
      options: ['To apply CSS grid columns', 'To identify which items changed, were added, or were removed across re-renders', 'To automatically sort items alphabetically', 'To persist items into localStorage'],
      correctIndex: 1,
      explanation: 'Stable keys let React reconcile list additions, removals, and reorderings accurately without losing component state.',
    },
  },
  {
    id: 'git-stash-log-ignore',
    track: 'git',
    moduleNumber: '25',
    title: 'Git Log, Diffs & Clean Commits',
    readMinutes: 6,
    summary: 'Inspect working changes with git diff, review concise commit history with git log --oneline, and revert mistakes without rewriting shared history.',
    keyTakeaways: [
      'Always inspect git status and git diff before staging files so debug scraps never slip into commits.',
      'Use git log --oneline to read branch history and commit hashes cleanly.',
      'Prefer git revert <hash> on shared branches instead of destructive history rewrites.',
    ],
    syntaxRows: [
      { token: 'git diff', role: 'Shows unstaged line-by-line edits', example: 'git diff src/styles.css' },
      { token: 'git log --oneline', role: 'Compact commit hash & message list', example: 'git log --oneline' },
      { token: 'git revert <hash>', role: 'Creates safe inverse commit', example: 'git revert 1b2c3d4' },
    ],
    runnableInBrowser: false,
    displayCode: `git status
git diff
git add .
git commit -m "chore: verify responsive grid tokens"
git log --oneline`,
    sampleLabel: 'Interactive Git Simulator Output',
    sampleOutput: `$ git status -> clean commit recorded -> compact log printed`,
    localSetupNote: 'In-browser Virtual Git CLI Simulator',
    challenge: {
      prompt: 'Run a sequence including git add, git commit -m, and git log --oneline.',
      hint: 'Include git commit -m "..." and git log in the simulated script.',
      checkLabel: 'Verify Git Commit & Log',
      requiredPatterns: ['git commit', 'git log'],
      minOutputLines: 1,
    },
    quiz: {
      question: 'Which command displays a compact single-line summary of commit hashes and messages?',
      options: ['git status', 'git log --oneline', 'git branch -a', 'git show --stat'],
      correctIndex: 1,
      explanation: 'git log --oneline prints each commit abbreviated hash and subject on a single readable line.',
    },
  },
  {
    id: 'node-env-json-server',
    track: 'node',
    moduleNumber: '26',
    title: 'Node.js Environment Config & JSON APIs',
    readMinutes: 7,
    summary: 'Read runtime environment variables safely with process.env and scaffold lightweight HTTP JSON servers in Node.js.',
    keyTakeaways: [
      'Store ports, secrets, and environment modes in process.env rather than hardcoding values.',
      'Provide sensible local defaults (process.env.PORT ?? "3000") for local development.',
      'Write persistent virtual files asynchronously using await fs.writeFile(...).',
    ],
    syntaxRows: [
      { token: 'process.env.PORT', role: 'Reads environment variable safely', example: 'const port = Number(process.env.PORT ?? 3000);' },
      { token: 'await fs.writeFile()', role: 'Writes serialized JSON asynchronously', example: 'await fs.writeFile("out.json", JSON.stringify(data));' },
      { token: 'await fs.readdir()', role: 'Lists files in workspace directory', example: 'const files = await fs.readdir(".");' },
    ],
    runnableInBrowser: false,
    displayCode: `import fs from 'node:fs/promises';

async function bootstrap() {
  const port = process.env.PORT || '3000';
  await fs.writeFile('status.json', JSON.stringify({ port, ready: true }));
  const files = await fs.readdir('.');
  console.log('Server port:', port);
  console.log('Virtual files:', files.join(', '));
}

bootstrap();`,
    sampleLabel: 'Node.js Virtual Runtime Output',
    sampleOutput: `Server port: 3000\nVirtual files: package.json, README.md, config.json, status.json`,
    localSetupNote: 'In-browser Node.js Virtual FS + process.env Sandbox',
    challenge: {
      prompt: 'Read process.env.PORT and write a JSON file using await fs.writeFile.',
      hint: 'Verify process.env and fs.writeFile appear in your script.',
      checkLabel: 'Verify Node Env & WriteFile',
      requiredPatterns: ['process.env', 'writeFile'],
    },
    quiz: {
      question: 'Where should server port numbers and API secrets live in a Node.js application?',
      options: ['Committed in client-side app.js', 'Inside process.env environment configuration', 'Inside index.html comments', 'Hardcoded in CSS custom properties'],
      correctIndex: 1,
      explanation: 'Environment variables via process.env keep deployment configuration and secrets out of source code.',
    },
  },
  {
    id: 'ts-narrowing-utilities',
    track: 'typescript',
    moduleNumber: '27',
    title: 'TypeScript Type Narrowing & Utility Types',
    readMinutes: 7,
    summary: 'Narrow union types safely with typeof and in checks, and derive clean variations using Partial<T>, Pick<T>, and Record<K, V>.',
    keyTakeaways: [
      'Discriminated unions (status: "ok" | "err") make switch statements exhaustively type-safe.',
      'Use typeof or property in guards before accessing type-specific fields.',
      'Built-in utility types like Partial<T> and Pick<T, K> prevent duplicate interface boilerplate.',
    ],
    syntaxRows: [
      { token: 'typeof val === "string"', role: 'Narrows primitive union branches', example: 'if (typeof id === "string") return id.toUpperCase();' },
      { token: 'Partial<User>', role: 'Makes all properties optional', example: 'function update(patch: Partial<User>) {}' },
      { token: 'Record<TrackId, number>', role: 'Maps finite keys to value type', example: 'const totals: Record<string, number> = { html: 6 };' },
    ],
    runnableInBrowser: false,
    displayCode: `type Result =
  | { status: 'ok'; count: number }
  | { status: 'error'; message: string };

function formatResult(res: Result): string {
  if (res.status === 'ok') {
    return \`Passed \${res.count} checks\`;
  }
  return \`Failed: \${res.message}\`;
}

const summary: Record<string, number> = { html: 6, css: 5, js: 4 };
console.log(formatResult({ status: 'ok', count: 15 }));
console.log('Tracks summary:', summary);`,
    sampleLabel: 'TypeScript Live Transpile & Console Output',
    sampleOutput: `Passed 15 checks\nTracks summary: {"html":6,"css":5,"js":4}`,
    localSetupNote: 'In-browser TypeScript Transpile + Console Runner',
    challenge: {
      prompt: 'Use a discriminated union type and Record<K, V> utility type, then log the formatted result.',
      hint: 'Check that Result union, Record<, and console.log are included.',
      checkLabel: 'Verify TS Narrowing & Utility Types',
      requiredPatterns: ['type ', 'Record<', 'console.log('],
    },
    quiz: {
      question: 'Which built-in TypeScript utility type turns every property on interface Config into an optional property?',
      options: ['Required<Config>', 'Partial<Config>', 'Readonly<Config>', 'Omit<Config>'],
      correctIndex: 1,
      explanation: 'Partial<T> constructs a type with all properties of T set to optional.',
    },
  },
  {
    id: 'ts-async-typed-fetch',
    track: 'typescript',
    moduleNumber: '28',
    title: 'TypeScript Async Promises & Typed Helpers',
    readMinutes: 6,
    summary: 'Annotate asynchronous Promise return types accurately and enforce strict response contracts across data helpers.',
    keyTakeaways: [
      'Async functions automatically return Promise<T>, where T matches the resolved return value.',
      'Validate unknown payloads with type guards before asserting typed shapes.',
      'Use readonly properties or ReadonlyArray<T> to protect shared state collections from accidental mutation.',
    ],
    syntaxRows: [
      { token: 'Promise<TrackStats>', role: 'Typed asynchronous result wrapper', example: 'async function loadStats(): Promise<TrackStats> { ... }' },
      { token: 'readonly id: string', role: 'Immutable object field modifier', example: 'interface Entry { readonly id: string; }' },
      { token: 'unknown', role: 'Type-safe top type requiring narrowing', example: 'function parse(raw: unknown): string' },
    ],
    runnableInBrowser: false,
    displayCode: `interface LessonMeta {
  readonly id: string;
  title: string;
  minutes: number;
}

async function summarizeCourse(items: readonly LessonMeta[]): Promise<string> {
  const totalMinutes = items.reduce((sum, item) => sum + item.minutes, 0);
  return \`\${items.length} modules · \${totalMinutes} min total\`;
}

summarizeCourse([
  { id: 'ts-1', title: 'Unions', minutes: 8 },
  { id: 'ts-2', title: 'Async', minutes: 6 },
]).then((summary) => console.log(summary));`,
    sampleLabel: 'TypeScript Live Transpile & Console Output',
    sampleOutput: `2 modules · 14 min total`,
    localSetupNote: 'In-browser TypeScript Transpile + Console Runner',
    challenge: {
      prompt: 'Declare a readonly property in an interface and return a typed Promise<string>.',
      hint: 'Verify readonly and Promise<string> appear in your TypeScript code.',
      checkLabel: 'Verify Async Promise Types',
      requiredPatterns: ['readonly', 'Promise<string>'],
    },
    quiz: {
      question: 'What return type annotation is required for an async function returning a number?',
      options: ['number', 'Async<number>', 'Promise<number>', 'Observable<number>'],
      correctIndex: 2,
      explanation: 'Every async JavaScript/TypeScript function wraps its return value in a Promise<T>.',
    },
  },
];

export const REFERENCE_ENTRIES: ReferenceEntry[] = [
  {
    id: 'ref-html-main',
    track: 'html',
    symbol: '<main>',
    category: 'Landmarks',
    syntax: '<main id="content">...</main>',
    summary: 'Specifies the primary unique content of the document body.',
    snippet: LESSONS[0].tryItCode,
  },
  {
    id: 'ref-html-dialog',
    track: 'html',
    symbol: '<dialog>',
    category: 'Interactive',
    syntax: '<dialog open>...</dialog>',
    summary: 'Native modal or non-modal dialog element with built-in Escape dismissal and backdrop.',
    snippet: {
      html: `<button id="openDlg" type="button">Open Native Dialog</button>
<dialog id="myDialog">
  <h3>Native HTML5 Dialog</h3>
  <p>Supports Escape key and ::backdrop styling out of the box.</p>
  <button id="closeDlg" type="button">Close</button>
</dialog>`,
      css: `body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
button { background: #10b981; color: #052e1c; border: 0; padding: 10px 16px; font-weight: 600; cursor: pointer; }
dialog { background: #11141b; color: #f1f5f9; border: 1px solid rgba(255,255,255,0.16); padding: 24px; max-width: 340px; }
dialog::backdrop { background: rgba(0, 0, 0, 0.72); }`,
      js: `const dlg = document.getElementById('myDialog');
document.getElementById('openDlg').addEventListener('click', () => dlg.showModal());
document.getElementById('closeDlg').addEventListener('click', () => dlg.close());`,
    },
  },
  {
    id: 'ref-html-details',
    track: 'html',
    symbol: '<details> / <summary>',
    category: 'Disclosure',
    syntax: '<details><summary>Title</summary>Body</details>',
    summary: 'Zero-JavaScript disclosure accordion widget with accessible expanded state.',
    snippet: {
      html: `<details open>
  <summary>Click to toggle technical specification</summary>
  <p>Native disclosure widgets require zero JavaScript for keyboard and screen-reader toggling.</p>
</details>`,
      css: `body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
details { border: 1px solid rgba(255,255,255,0.14); background: #11141b; padding: 16px; max-width: 440px; }
summary { cursor: pointer; font-weight: 600; color: #34d399; }
p { margin: 12px 0 0; color: #94a3b8; font-size: 14px; }`,
      js: `document.querySelector('details').addEventListener('toggle', (e) => {
  console.log('Details open:', e.target.open);
});`,
    },
  },
  {
    id: 'ref-html-table',
    track: 'html',
    symbol: '<table> / <th scope>',
    category: 'Tabular Data',
    syntax: '<th scope="col">Header</th>',
    summary: 'Associates table headings explicitly with data columns or rows.',
    snippet: LESSONS[2].tryItCode,
  },
  {
    id: 'ref-css-grid',
    track: 'css',
    symbol: 'display: grid',
    category: 'Layout',
    syntax: 'grid-template-columns: repeat(3, 1fr);',
    summary: 'Two-dimensional track layout engine for rows and columns simultaneously.',
    snippet: LESSONS[3].tryItCode,
  },
  {
    id: 'ref-css-clamp',
    track: 'css',
    symbol: 'clamp()',
    category: 'Fluid Typography',
    syntax: 'font-size: clamp(1.5rem, 3vw, 2.75rem);',
    summary: 'Clamps a responsive value between a strict minimum and maximum bound.',
    snippet: {
      html: `<h1 class="fluid-title">Fluid Architectural Scale</h1>
<p>Resize the preview width to observe continuous typography scaling between 22px and 44px.</p>`,
      css: `body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.fluid-title { font-size: clamp(1.375rem, 4vw, 2.75rem); margin: 0 0 12px; color: #34d399; }
p { color: #94a3b8; max-width: 56ch; line-height: 1.6; }`,
      js: `console.log('Computed h1 size:', getComputedStyle(document.querySelector('h1')).fontSize);`,
    },
  },
  {
    id: 'ref-css-var',
    track: 'css',
    symbol: 'var(--token)',
    category: 'Design Tokens',
    syntax: 'color: var(--accent, #10b981);',
    summary: 'Cascading custom properties scoped to DOM elements and updated live via JS.',
    snippet: LESSONS[4].tryItCode,
  },
  {
    id: 'ref-css-flex',
    track: 'css',
    symbol: 'display: flex',
    category: 'Layout',
    syntax: 'display: flex; align-items: center; gap: 16px;',
    summary: 'One-dimensional flexible box layout for navigation bars, rows, and toolbars.',
    snippet: LESSONS[5].tryItCode,
  },
  {
    id: 'ref-js-closest',
    track: 'javascript',
    symbol: 'element.closest()',
    category: 'DOM Traversal',
    syntax: "event.target.closest('button[data-id]')",
    summary: 'Finds the nearest ancestor (or self) matching a CSS selector for safe delegation.',
    snippet: LESSONS[6].tryItCode,
  },
  {
    id: 'ref-js-fetch',
    track: 'javascript',
    symbol: 'async / await',
    category: 'Asynchronous',
    syntax: 'const res = await fetch(url);',
    summary: 'Suspends async execution until a Promise settles without blocking the UI thread.',
    snippet: LESSONS[7].tryItCode,
  },
  {
    id: 'ref-js-storage',
    track: 'javascript',
    symbol: 'localStorage',
    category: 'Web Storage',
    syntax: "localStorage.setItem('key', JSON.stringify(val))",
    summary: 'Persists stringified application state synchronously across browser reloads.',
    snippet: {
      html: `<div class="box">
  <label for="note">Persistent Note</label>
  <input id="note" type="text" placeholder="Type something..." />
  <button id="saveNote" type="button">Save to Storage</button>
  <p id="savedOut"></p>
</div>`,
      css: `body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.box { display: grid; gap: 10px; max-width: 360px; background: #11141b; border: 1px solid rgba(255,255,255,0.12); padding: 20px; }
input { background: #0b0d11; border: 1px solid rgba(255,255,255,0.16); color: #f8fafc; padding: 8px 12px; }
button { background: #10b981; color: #052e1c; border: 0; padding: 10px 14px; font-weight: 600; cursor: pointer; }
p { margin: 0; font-size: 13px; color: #94a3b8; }`,
      js: `const input = document.getElementById('note');
const out = document.getElementById('savedOut');
const existing = localStorage.getItem('syntaxgrid_demo_note');
if (existing) { input.value = existing; out.textContent = 'Restored: ' + existing; }

document.getElementById('saveNote').addEventListener('click', () => {
  localStorage.setItem('syntaxgrid_demo_note', input.value);
  out.textContent = 'Saved: ' + input.value;
  console.log('Saved to localStorage:', input.value);
});`,
    },
  },
  {
    id: 'ref-js-array-map',
    track: 'javascript',
    symbol: 'Array.prototype.filter / map',
    category: 'Collections',
    syntax: 'items.filter(x => x.active).map(render)',
    summary: 'Pure immutable array transformations for deriving filtered lists and UI projections.',
    snippet: {
      html: `<button id="filterBtn" type="button">Filter Passed (>= 80)</button>
<ul id="scores"></ul>`,
      css: `body { padding: 24px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
button { background: #10b981; color: #052e1c; border: 0; padding: 8px 14px; font-weight: 600; cursor: pointer; }
ul { margin-top: 16px; padding-left: 18px; color: #cbd5e1; }`,
      js: `const students = [
  { name: 'HTML5 Quiz', score: 94 },
  { name: 'CSS Grid Lab', score: 88 },
  { name: 'Async Challenge', score: 72 }
];
const list = document.getElementById('scores');
function render(items) {
  list.innerHTML = items.map(s => \`<li>\${s.name}: \${s.score}%</li>\`).join('');
}
render(students);
document.getElementById('filterBtn').addEventListener('click', () => {
  const passed = students.filter(s => s.score >= 80);
  render(passed);
  console.log('Filtered count:', passed.length);
});`,
    },
  },
  {
    id: 'ref-sql-select',
    track: 'sql',
    symbol: 'SELECT / JOIN / GROUP BY',
    category: 'Queries',
    syntax: 'SELECT col, COUNT(*) FROM tbl GROUP BY col;',
    summary: 'Query, join, filter, and aggregate relational database tables.',
    attributes: [
      { name: 'WHERE', description: 'Filters individual rows before grouping' },
      { name: 'HAVING', description: 'Filters aggregated groups after GROUP BY' },
    ],
  },
  {
    id: 'ref-sql-joins',
    track: 'sql',
    symbol: 'INNER JOIN / LEFT JOIN',
    category: 'Relational Joins',
    syntax: 'FROM a LEFT JOIN b ON a.id = b.a_id',
    summary: 'Combines columns across related tables using matching key predicates.',
    attributes: [
      { name: 'INNER JOIN', description: 'Returns rows with matches in both tables' },
      { name: 'LEFT JOIN', description: 'Keeps all left rows even without right matches' },
    ],
  },
  {
    id: 'ref-sql-insert-update',
    track: 'sql',
    symbol: 'INSERT INTO / UPDATE',
    category: 'Mutations',
    syntax: 'UPDATE learners SET active = 1 WHERE id = 6;',
    summary: 'Inserts new records or safely updates existing rows scoped by a WHERE clause.',
  },
  {
    id: 'ref-python-collections',
    track: 'python',
    symbol: 'list / dict / set',
    category: 'Data Structures',
    syntax: 'roles = {"Ada": "Architect"}',
    summary: 'Core Python containers for ordered sequences, fast key-value maps, and unique sets.',
    attributes: [
      { name: 'append(x)', description: 'Adds item to end of list in place' },
      { name: 'dict.get(k, default)', description: 'Safely looks up key without raising KeyError' },
    ],
  },
  {
    id: 'ref-python-comprehensions',
    track: 'python',
    symbol: '[expr for x in iter if cond]',
    category: 'Iteration',
    syntax: 'squares = [n * n for n in range(5) if n > 0]',
    summary: 'Concise expression syntax for building filtered and transformed lists.',
  },
  {
    id: 'ref-python-def',
    track: 'python',
    symbol: 'def fn(param=default):',
    category: 'Functions',
    syntax: 'def greet(name="Developer"): return f"Hi {name}"',
    summary: 'Defines reusable functions with positional, default, and return values.',
  },
  {
    id: 'ref-react-usestate',
    track: 'react',
    symbol: 'useState(initialValue)',
    category: 'Hooks',
    syntax: 'const [count, setCount] = useState(0);',
    summary: 'Declares reactive component state and returns a setter that schedules re-render.',
    attributes: [
      { name: 'state', description: 'Current snapshot value for the active render' },
      { name: 'setState(next)', description: 'Accepts next value or updater function (prev => ...)' },
    ],
  },
  {
    id: 'ref-react-props-map',
    track: 'react',
    symbol: 'items.map(item => <Item key={item.id} />)',
    category: 'Rendering',
    syntax: '{items.map((x) => <li key={x.id}>{x.name}</li>)}',
    summary: 'Renders dynamic lists cleanly using stable unique key props.',
  },
  {
    id: 'ref-react-controlled-input',
    track: 'react',
    symbol: '<input value={val} onChange={...} />',
    category: 'Forms',
    syntax: '<input value={query} onChange={(e) => setQuery(e.target.value)} />',
    summary: 'Binds DOM form input state directly to React state for instant validation.',
  },
  {
    id: 'ref-git-workflow',
    track: 'git',
    symbol: 'git switch / commit / revert',
    category: 'Version Control',
    syntax: 'git switch -c feat && git commit -m "..."',
    summary: 'Everyday commands for branching, staging snapshots, and safely reverting commits.',
    attributes: [
      { name: '-c <branch>', description: 'Creates and switches to a new branch atomically' },
      { name: '-m "<msg>"', description: 'Records commit message inline without opening editor' },
    ],
  },
  {
    id: 'ref-git-merge-diff',
    track: 'git',
    symbol: 'git diff / git merge / git log',
    category: 'History & Diffs',
    syntax: 'git log --oneline -n 5',
    summary: 'Inspects working tree diffs, integrates feature branches, and reviews concise commit history.',
  },
  {
    id: 'ref-node-fs',
    track: 'node',
    symbol: 'node:fs/promises',
    category: 'File System',
    syntax: "import fs from 'node:fs/promises';",
    summary: 'Asynchronous promise-based API for reading, writing, and listing files.',
    attributes: [
      { name: 'readFile(path, "utf8")', description: 'Reads UTF-8 file text asynchronously' },
      { name: 'writeFile(path, data)', description: 'Writes or replaces file contents safely' },
    ],
  },
  {
    id: 'ref-node-path-env',
    track: 'node',
    symbol: 'node:path & process.env',
    category: 'Runtime Config',
    syntax: "const p = path.join('src', 'index.ts');",
    summary: 'Constructs OS-agnostic file paths and reads runtime configuration from environment variables.',
  },
  {
    id: 'ref-ts-union-interface',
    track: 'typescript',
    symbol: 'interface / type Union = A | B',
    category: 'Type Contracts',
    syntax: "type Status = 'idle' | 'loading' | 'done';",
    summary: 'Models object shapes and strict literal unions checked at compile time.',
    attributes: [
      { name: 'interface', description: 'Describes extensible object property contracts' },
      { name: '| (union)', description: 'Restricts values to one of several exact types' },
    ],
  },
  {
    id: 'ref-ts-generics',
    track: 'typescript',
    symbol: 'function fn<T>(arg: T): T',
    category: 'Generics',
    syntax: 'function firstItem<T>(items: T[]): T | undefined',
    summary: 'Preserves caller type information cleanly across reusable utility functions.',
  },
];

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    id: 'ex1',
    track: 'html',
    topic: 'HTML',
    kind: 'mcq',
    title: 'Choose the correct heading element',
    question: 'Which element represents the most important heading on a page?',
    options: ['<head>', '<h1>', '<header>'],
    correctIndex: 1,
    explanation: '<h1> is the highest-level document heading. <head> holds metadata and <header> is a section or page introduction.',
  },
  {
    id: 'ex2',
    track: 'css',
    topic: 'CSS',
    kind: 'mcq',
    title: 'Select a class selector',
    question: 'Which selector targets every element with class="card"?',
    options: ['#card', '.card', 'card'],
    correctIndex: 1,
    explanation: 'A leading dot selects a class attribute; a hash (#) targets a unique element ID.',
  },
  {
    id: 'ex3',
    track: 'javascript',
    topic: 'JavaScript',
    kind: 'mcq',
    title: 'Declare a constant binding',
    question: 'Which keyword declares a binding that cannot be reassigned?',
    options: ['var', 'let', 'const'],
    correctIndex: 2,
    explanation: 'const prevents reassignment of the variable binding while keeping code intent clear.',
  },
  {
    id: 'ex4',
    track: 'html',
    topic: 'HTML',
    kind: 'fill',
    title: 'Accessible image alternative text',
    question: 'Fill in the missing HTML attribute that describes an informative image for screen readers:',
    codeTemplate: '<img src="grid.jpg" ___="Architectural wireframe diagram" />',
    acceptedAnswers: ['alt'],
    options: [],
    correctIndex: 0,
    explanation: 'The alt attribute provides accessible replacement text when an image cannot be seen or fails to load.',
  },
  {
    id: 'ex5',
    track: 'css',
    topic: 'CSS',
    kind: 'fill',
    title: 'Establish a CSS Grid container',
    question: 'Complete the CSS declaration to turn .matrix into a CSS Grid layout container:',
    codeTemplate: '.matrix { display: ___; grid-template-columns: repeat(2, 1fr); }',
    acceptedAnswers: ['grid'],
    options: [],
    correctIndex: 0,
    explanation: 'display: grid enables a two-dimensional grid formatting context on the element.',
  },
  {
    id: 'ex6',
    track: 'javascript',
    topic: 'JavaScript',
    kind: 'mcq',
    title: 'Listen for user clicks',
    question: 'Which DOM method registers an event handler cleanly on an element?',
    options: ['addEventListener()', 'queryEvent()', 'onClick()'],
    correctIndex: 0,
    explanation: 'addEventListener attaches one or more listeners without overwriting existing handlers.',
  },
  {
    id: 'ex7',
    track: 'python',
    topic: 'Python',
    kind: 'fill',
    title: 'Define a Python function',
    question: 'Fill in the Python keyword used to define a function:',
    codeTemplate: '___ greet(name):\n    return f"Hello {name}"',
    acceptedAnswers: ['def'],
    options: [],
    correctIndex: 0,
    explanation: 'Python functions are declared with the def keyword followed by the function name and parameter list.',
  },
  {
    id: 'ex8',
    track: 'sql',
    topic: 'SQL',
    kind: 'fill',
    title: 'Filter SQL rows',
    question: 'Complete the SQL query to return only active learners:',
    codeTemplate: 'SELECT name, city FROM learners ___ active = 1;',
    acceptedAnswers: ['WHERE', 'where'],
    options: [],
    correctIndex: 0,
    explanation: 'The WHERE clause filters table rows before selection or aggregation.',
  },
  {
    id: 'ex9',
    track: 'react',
    topic: 'React',
    kind: 'fill',
    title: 'Initialize React state',
    question: 'Complete the React hook call to initialize a numeric counter at 0:',
    codeTemplate: 'const [count, setCount] = ___(0);',
    acceptedAnswers: ['useState'],
    options: [],
    correctIndex: 0,
    explanation: 'useState(initialValue) declares reactive state inside a React function component.',
  },
  {
    id: 'ex10',
    track: 'git',
    topic: 'Git',
    kind: 'mcq',
    title: 'Create and switch branch',
    question: 'Which command creates and checks out a new branch named feat-grid in one step?',
    options: ['git branch feat-grid', 'git switch -c feat-grid', 'git merge feat-grid'],
    correctIndex: 1,
    explanation: 'git switch -c creates the branch and switches HEAD to it immediately.',
  },
  {
    id: 'ex11',
    track: 'node',
    topic: 'Node.js',
    kind: 'fill',
    title: 'Import Node built-in module',
    question: 'Complete the protocol prefix recommended for Node.js built-in module imports:',
    codeTemplate: "import fs from '___fs/promises';",
    acceptedAnswers: ['node:'],
    options: [],
    correctIndex: 0,
    explanation: 'Prefixing built-in imports with node: prevents accidental third-party package shadowing.',
  },
  {
    id: 'ex12',
    track: 'typescript',
    topic: 'TypeScript',
    kind: 'mcq',
    title: 'Create a union type',
    question: 'Which operator combines multiple allowed types into a union type in TypeScript?',
    options: ['&', '|', '||'],
    correctIndex: 1,
    explanation: 'A single pipe (|) defines a TypeScript union type.',
  },
];
