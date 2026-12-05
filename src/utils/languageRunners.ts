import { transform } from 'sucrase';
import { compilePlaygroundDocument } from './playground';

export interface TranspileResult {
  ok: boolean;
  jsCode: string;
  error?: string;
}

export function transpileTypeScript(tsCode: string): TranspileResult {
  try {
    const result = transform(tsCode, {
      transforms: ['typescript'],
    });
    return { ok: true, jsCode: result.code };
  } catch (err) {
    return {
      ok: false,
      jsCode: '',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function compileTypeScriptDocument(tsCode: string, channelId: string): {
  srcDoc: string;
  compileError?: string;
} {
  const transpiled = transpileTypeScript(tsCode);
  if (!transpiled.ok) {
    return {
      compileError: transpiled.error,
      srcDoc: compilePlaygroundDocument({
        html: `<div style="padding:20px;font-family:monospace;color:#fda4af;">TypeScript Syntax Error: ${escapeHtml(transpiled.error ?? 'Unknown error')}</div>`,
        css: 'body { margin:0; background:#0b0d11; }',
        js: `console.error(${JSON.stringify(transpiled.error ?? 'Syntax error')});`,
        channelId,
      }),
    };
  }

  return {
    srcDoc: compilePlaygroundDocument({
      html: `<div class="ts-shell">
  <p class="ts-kicker">TypeScript Runtime Output</p>
  <pre id="ts-stdout" class="ts-out">Executing transpiled TypeScript...</pre>
</div>`,
      css: `body { margin: 0; padding: 20px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.ts-shell { border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 16px; }
.ts-kicker { margin: 0 0 8px; font-size: 12px; color: #34d399; font-family: monospace; }
.ts-out { margin: 0; font-family: monospace; font-size: 13px; color: #e2e8f0; white-space: pre-wrap; line-height: 1.5; }`,
      js: `const __tsOut = document.getElementById('ts-stdout');
const __lines = [];
const __origLog = console.log;
console.log = (...args) => {
  __lines.push(args.map((a) => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
  __tsOut.textContent = __lines.join('\\n');
  __origLog(...args);
};
${transpiled.jsCode}
if (__lines.length === 0) {
  __tsOut.textContent = 'Transpiled & ran cleanly with 0 console statements.';
}`,
      channelId,
    }),
  };
}

export function compileReactDocument(
  jsxCode: string,
  channelId: string
): { srcDoc: string; compileError?: string } {
  try {
    // Rewrite `export default function` or `export function` cleanly for inline iframe execution
    const cleaned = jsxCode
      .replace(/^\s*import\s+.*?from\s+['"]react['"];?\s*$/gm, '')
      .replace(/export\s+default\s+function\s+([A-Za-z_]\w*)/g, 'function $1')
      .replace(/export\s+function\s+([A-Za-z_]\w*)/g, 'function $1');

    const result = transform(cleaned, {
      transforms: ['typescript', 'jsx'],
      jsxPragma: 'React.createElement',
      jsxFragmentPragma: 'React.Fragment',
    });

    // Detect primary component name so we can mount it automatically
    const fnMatch = cleaned.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(/);
    const componentName = fnMatch ? fnMatch[1] : 'App';

    const runtimePrefix = `
const React = (() => {
  let hooks = [];
  let hookIdx = 0;
  let pendingEffects = [];
  let rootComp = null;
  let rootProps = {};
  let mountEl = null;

  function depsChanged(prevDeps, nextDeps) {
    if (!prevDeps || !nextDeps) return true;
    if (prevDeps.length !== nextDeps.length) return true;
    for (let i = 0; i < nextDeps.length; i++) {
      if (!Object.is(prevDeps[i], nextDeps[i])) return true;
    }
    return false;
  }

  function renderNow() {
    if (!mountEl || !rootComp) return;
    const activeEl = document.activeElement;
    const activeTag = activeEl ? activeEl.tagName : null;
    const activePlaceholder = activeEl && activeEl.getAttribute ? activeEl.getAttribute('placeholder') : null;
    const selStart = activeEl && 'selectionStart' in activeEl ? activeEl.selectionStart : null;

    hookIdx = 0;
    pendingEffects = [];
    const vnode = rootComp(rootProps);
    mountEl.innerHTML = '';
    mountEl.appendChild(createDom(vnode));

    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
      const selector = activePlaceholder ? activeTag.toLowerCase() + '[placeholder="' + activePlaceholder + '"]' : activeTag.toLowerCase();
      const restored = mountEl.querySelector(selector);
      if (restored) {
        restored.focus();
        if (selStart !== null && 'setSelectionRange' in restored) {
          try { restored.setSelectionRange(selStart, selStart); } catch {}
        }
      }
    }

    const effectsToRun = pendingEffects.slice();
    pendingEffects = [];
    effectsToRun.forEach((entry) => {
      if (typeof entry.cleanup === 'function') {
        try { entry.cleanup(); } catch {}
      }
      const nextCleanup = entry.fn();
      entry.cleanup = typeof nextCleanup === 'function' ? nextCleanup : null;
    });
  }

  function useState(initial) {
    const idx = hookIdx++;
    if (!(idx in hooks)) {
      hooks[idx] = typeof initial === 'function' ? initial() : initial;
    }
    const setState = (next) => {
      hooks[idx] = typeof next === 'function' ? next(hooks[idx]) : next;
      renderNow();
    };
    return [hooks[idx], setState];
  }

  function useEffect(fn, deps) {
    const idx = hookIdx++;
    const prev = hooks[idx];
    const shouldRun = !prev || deps === undefined || depsChanged(prev.deps, deps);
    const record = prev || { deps: undefined, cleanup: null, fn };
    record.fn = fn;
    hooks[idx] = record;
    if (shouldRun) {
      record.deps = deps;
      pendingEffects.push(record);
    }
  }

  function useRef(initial) {
    const idx = hookIdx++;
    if (!(idx in hooks)) {
      hooks[idx] = { current: initial };
    }
    return hooks[idx];
  }

  function useMemo(factory, deps) {
    const idx = hookIdx++;
    const prev = hooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      hooks[idx] = { value: factory(), deps };
    }
    return hooks[idx].value;
  }

  function createElement(type, props, ...children) {
    return { type, props: props || {}, children: children.flat(Infinity) };
  }

  function Fragment({ children }) {
    return children;
  }

  function createDom(node) {
    if (node === null || node === undefined || typeof node === 'boolean') {
      return document.createTextNode('');
    }
    if (typeof node === 'string' || typeof node === 'number') {
      return document.createTextNode(String(node));
    }
    if (Array.isArray(node)) {
      const frag = document.createDocumentFragment();
      node.forEach((child) => frag.appendChild(createDom(child)));
      return frag;
    }
    if (typeof node.type === 'function') {
      if (node.type === Fragment) return createDom(node.children);
      return createDom(node.type({ ...(node.props || {}), children: node.children }));
    }
    const el = document.createElement(node.type);
    const props = node.props || {};
    Object.keys(props).forEach((key) => {
      if (key === 'children' || key === 'key') return;
      if (key === 'className') el.className = props[key];
      else if (key === 'style' && props[key] && typeof props[key] === 'object') {
        Object.assign(el.style, props[key]);
      } else if (key.startsWith('on') && typeof props[key] === 'function') {
        const evt = key.slice(2).toLowerCase();
        el.addEventListener(evt === 'change' && el.tagName === 'INPUT' ? 'input' : evt, props[key]);
      } else if (key === 'value' && 'value' in el) {
        el.value = props[key] ?? '';
      } else if (typeof props[key] === 'boolean') {
        if (props[key]) el.setAttribute(key, '');
      } else if (props[key] !== undefined && props[key] !== null) {
        el.setAttribute(key, String(props[key]));
      }
    });
    node.children.forEach((c) => el.appendChild(createDom(c)));
    return el;
  }

  function mount(Component, el, props = {}) {
    rootComp = Component;
    rootProps = props;
    mountEl = el;
    renderNow();
  }

  return { createElement, Fragment, useState, useEffect, useRef, useMemo, mount };
})();
const { useState, useEffect, useRef, useMemo, Fragment } = React;
`;

    return {
      srcDoc: compilePlaygroundDocument({
        html: `<div id="react-root"></div>`,
        css: `body { margin: 0; padding: 20px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
input, button, select { font-family: inherit; }
button { background: #10b981; color: #052e1c; border: 0; padding: 8px 14px; font-weight: 600; cursor: pointer; }
input { background: #11141b; border: 1px solid rgba(255,255,255,0.16); color: #f8fafc; padding: 8px 12px; }
ul { padding-left: 18px; }
li { margin-bottom: 6px; }`,
        js: `${runtimePrefix}
${result.code}
if (typeof ${componentName} === 'function') {
  React.mount(${componentName}, document.getElementById('react-root'), { label: 'Lessons completed', trackName: 'React 19', totalLessons: 19 });
} else {
  console.error('Define a capitalized component function (e.g. function App()) to render.');
}`,
        channelId,
      }),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      compileError: msg,
      srcDoc: compilePlaygroundDocument({
        html: `<div style="padding:20px;font-family:monospace;color:#fda4af;">JSX Error: ${escapeHtml(msg)}</div>`,
        css: 'body { margin:0; background:#0b0d11; }',
        js: `console.error(${JSON.stringify(msg)});`,
        channelId,
      }),
    };
  }
}

export function compileNodeDocument(
  nodeCode: string,
  channelId: string
): { srcDoc: string; compileError?: string } {
  try {
    // Rewrite ESM imports of node:fs/promises and node:path into local shims
    const adapted = nodeCode
      .replace(/import\s+fs\s+from\s+['"]node:fs\/promises['"];?/g, 'const fs = __nodeFsPromises;')
      .replace(/import\s+path\s+from\s+['"]node:path['"];?/g, 'const path = __nodePath;')
      .replace(/import\s+http\s+from\s+['"]node:http['"];?/g, 'const http = __nodeHttp;');

    const result = transform(adapted, {
      transforms: ['typescript'],
    });

    const nodeShim = `
const __vfs = {
  'package.json': JSON.stringify({ name: 'syntaxgrid', version: '1.0.0', type: 'module' }, null, 2),
  'README.md': '# SyntaxGrid Node Sandbox\\nEdit and execute Node scripts directly in browser.',
  'config.json': JSON.stringify({ env: 'sandbox', port: 3000 }, null, 2)
};
const __nodeFsPromises = {
  async readFile(filePath) {
    const name = String(filePath).split('/').pop();
    if (!(name in __vfs)) throw new Error("ENOENT: no such file '" + filePath + "'");
    return __vfs[name];
  },
  async writeFile(filePath, content) {
    const name = String(filePath).split('/').pop();
    __vfs[name] = String(content);
  },
  async readdir() {
    return Object.keys(__vfs);
  }
};
const __nodePath = {
  resolve(...parts) { return '/' + parts.filter(Boolean).join('/').replace(/^\\/+/, ''); },
  join(...parts) { return parts.filter(Boolean).join('/'); },
  basename(p) { return String(p).split('/').pop() || ''; }
};
const __nodeHttp = {
  createServer() {
    return {
      listen(port, cb) {
        console.log('Simulated HTTP server handler bound to port', port);
        if (cb) cb();
      }
    };
  }
};
const process = { env: { PORT: '3000', NODE_ENV: 'development' } };
`;

    return {
      srcDoc: compilePlaygroundDocument({
        html: `<div class="node-shell">
  <p class="node-kicker">Node.js Virtual Runtime (In-Memory FS)</p>
  <pre id="node-stdout" class="node-out">Running Node.js script...</pre>
</div>`,
        css: `body { margin: 0; padding: 20px; background: #0b0d11; color: #f1f5f9; font-family: system-ui, sans-serif; }
.node-shell { border: 1px solid rgba(255,255,255,0.12); background: #11141b; padding: 16px; }
.node-kicker { margin: 0 0 8px; font-size: 12px; color: #34d399; font-family: monospace; }
.node-out { margin: 0; font-family: monospace; font-size: 13px; color: #e2e8f0; white-space: pre-wrap; line-height: 1.5; }`,
        js: `${nodeShim}
const __nodeOut = document.getElementById('node-stdout');
const __lines = [];
const __origLog = console.log;
console.log = (...args) => {
  __lines.push(args.map((a) => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
  __nodeOut.textContent = __lines.join('\\n');
  __origLog(...args);
};
(async () => {
  try {
    ${result.code}
    await new Promise((r) => setTimeout(r, 30));
    if (__lines.length === 0) {
      __nodeOut.textContent = 'Completed with exit code 0.';
    }
  } catch (err) {
    __nodeOut.textContent = 'Runtime Error: ' + (err && err.message ? err.message : String(err));
    console.error(err);
  }
})();`,
        channelId,
      }),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      compileError: msg,
      srcDoc: compilePlaygroundDocument({
        html: `<div style="padding:20px;font-family:monospace;color:#fda4af;">Node Syntax Error: ${escapeHtml(msg)}</div>`,
        css: 'body { margin:0; background:#0b0d11; }',
        js: `console.error(${JSON.stringify(msg)});`,
        channelId,
      }),
    };
  }
}

export interface GitSimResult {
  ok: boolean;
  output: string[];
  currentBranch: string;
  branches: string[];
  commits: { hash: string; message: string; branch: string }[];
}

export function simulateGitScript(script: string): GitSimResult {
  const lines = script
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  let currentBranch = 'main';
  const branches = new Set<string>(['main']);
  let stagedChanges = 0;
  let workingChanges = 2;
  const commits: { hash: string; message: string; branch: string }[] = [
    { hash: '1b2c3d4', message: 'chore: initial repository scaffold', branch: 'main' },
  ];
  const output: string[] = [];

  for (const cmd of lines) {
    if (!cmd.startsWith('git ')) {
      output.push(`$ ${cmd}`);
      output.push(`Executed non-git shell step.`);
      continue;
    }
    output.push(`$ ${cmd}`);
    const rest = cmd.slice(4).trim();

    if (rest === 'status') {
      output.push(`On branch ${currentBranch}`);
      output.push(
        stagedChanges > 0
          ? `Changes to be committed: (${stagedChanges} staged file${stagedChanges > 1 ? 's' : ''})`
          : workingChanges > 0
            ? `Changes not staged for commit: (${workingChanges} modified file${workingChanges > 1 ? 's' : ''})`
            : `nothing to commit, working tree clean`
      );
    } else if (rest.startsWith('switch -c ') || rest.startsWith('checkout -b ')) {
      const target = rest.split(/\s+/)[2];
      if (!target) {
        return {
          ok: false,
          output: [...output, 'fatal: missing branch name'],
          currentBranch,
          branches: Array.from(branches),
          commits,
        };
      }
      branches.add(target);
      currentBranch = target;
      output.push(`Switched to a new branch '${target}'`);
    } else if (rest.startsWith('switch ') || rest.startsWith('checkout ')) {
      const target = rest.split(/\s+/)[1];
      if (!branches.has(target)) {
        return {
          ok: false,
          output: [...output, `error: pathspec '${target}' did not match any branch`],
          currentBranch,
          branches: Array.from(branches),
          commits,
        };
      }
      currentBranch = target;
      output.push(`Switched to branch '${target}'`);
    } else if (rest === 'branch') {
      for (const b of branches) {
        output.push(b === currentBranch ? `* ${b}` : `  ${b}`);
      }
    } else if (rest.startsWith('add ')) {
      stagedChanges = Math.max(1, workingChanges);
      workingChanges = 0;
      output.push(`Staged changes (${rest.slice(4).trim()}).`);
    } else if (rest.startsWith('commit')) {
      const msgMatch = rest.match(/-m\s+["']([^"']+)["']/);
      const message = msgMatch ? msgMatch[1] : 'update files';
      const hash = (commits.length + 5).toString(16) + 'e6f7a8'.slice(0, 6);
      commits.unshift({ hash, message, branch: currentBranch });
      stagedChanges = 0;
      output.push(`[${currentBranch} ${hash}] ${message}`);
    } else if (rest.startsWith('merge ')) {
      const source = rest.slice(6).trim();
      if (!branches.has(source)) {
        return {
          ok: false,
          output: [...output, `merge: ${source} - not something we can merge`],
          currentBranch,
          branches: Array.from(branches),
          commits,
        };
      }
      output.push(`Fast-forward merge '${source}' into '${currentBranch}'`);
    } else if (rest.startsWith('log')) {
      commits.forEach((c) => output.push(`${c.hash} (${c.branch}) ${c.message}`));
    } else if (rest.startsWith('revert ')) {
      const targetHash = rest.slice(7).trim();
      const hash = (commits.length + 9).toString(16) + 'a1b2c3'.slice(0, 6);
      commits.unshift({ hash, message: `Revert "${targetHash}"`, branch: currentBranch });
      output.push(`[${currentBranch} ${hash}] Revert "${targetHash}"`);
    } else if (rest.startsWith('diff')) {
      output.push(`diff --git a/styles.css b/styles.css`);
      output.push(`+ --grid-gap: 1px;`);
    } else {
      output.push(`git: simulated '${rest}' cleanly.`);
    }
  }

  return {
    ok: true,
    output,
    currentBranch,
    branches: Array.from(branches),
    commits,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
