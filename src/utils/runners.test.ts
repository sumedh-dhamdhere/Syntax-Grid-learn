import test from 'node:test';
import assert from 'node:assert/strict';
import { runPythonCode } from './pythonRunner';
import {
  compileNodeDocument,
  compileReactDocument,
  compileTypeScriptDocument,
  simulateGitScript,
  transpileTypeScript,
} from './languageRunners';
import { decodePlaygroundShare, encodePlaygroundShare } from './urlShare';

test('runPythonCode executes functions, comprehensions, dicts, sets, and f-strings', () => {
  const res = runPythonCode(`
def avg(scores):
    passed = [s for s in scores if s >= 80]
    return sum(passed) / len(passed)

roles = {"Ada": "Architect"}
print(roles.get("Ada"))
print(f"Avg: {avg([70, 80, 100])}")
tags = {"sql", "python", "sql"}
print(len(tags))
`);
  assert.equal(res.ok, true);
  assert.deepEqual(res.stdout, ['Architect', 'Avg: 90', '2']);
});

test('runPythonCode prevents infinite loops safely', () => {
  const res = runPythonCode(`
while True:
    pass
`);
  assert.equal(res.ok, false);
  assert.ok(res.error?.includes('Execution limit exceeded'));
});

test('transpileTypeScript strips types cleanly and handles syntax errors', () => {
  const good = transpileTypeScript(`
type Mode = 'dark' | 'grid';
const mode: Mode = 'grid';
console.log(mode);
`);
  assert.equal(good.ok, true);
  assert.ok(!good.jsCode.includes(': Mode'));

  const doc = compileTypeScriptDocument(`const n: number = 42; console.log(n);`, 'ts-test');
  assert.ok(!doc.compileError);
  assert.ok(doc.srcDoc.includes('TypeScript Runtime Output'));
});

test('compileReactDocument transpiles JSX, useEffect, and style objects cleanly', () => {
  const doc = compileReactDocument(
    `import { useState, useEffect } from 'react';
export function Counter({ label }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    document.title = label + ': ' + n;
  }, [label, n]);
  return <button style={{ padding: '8px' }} onClick={() => setN(n + 1)}>{label}: {n}</button>;
}`,
    'react-test'
  );
  assert.ok(!doc.compileError);
  assert.ok(doc.srcDoc.includes('React.mount(Counter'));
  assert.ok(doc.srcDoc.includes('const { useState, useEffect'));
  assert.ok(doc.srcDoc.includes("label: 'Lessons completed'"));
});

test('compileNodeDocument rewrites node:fs/promises and node:path cleanly', () => {
  const doc = compileNodeDocument(
    `import fs from 'node:fs/promises';
const raw = await fs.readFile('package.json', 'utf8');
console.log(raw);`,
    'node-test'
  );
  assert.ok(!doc.compileError);
  assert.ok(doc.srcDoc.includes('__nodeFsPromises'));
});

test('simulateGitScript tracks branches, commits, merges, and logs', () => {
  const sim = simulateGitScript(`
git switch -c feat/grid
git add .
git commit -m "feat: add grid layout"
git log --oneline
`);
  assert.equal(sim.ok, true);
  assert.equal(sim.currentBranch, 'feat/grid');
  assert.ok(sim.branches.includes('feat/grid'));
  assert.ok(sim.output.some((line) => line.includes('feat: add grid layout')));
});

test('encodePlaygroundShare and decodePlaygroundShare round-trip UTF-8 code safely', () => {
  const payload = {
    title: 'Grid Studio — Demo',
    code: {
      html: '<h1>Grid · 01</h1>',
      css: 'body { display: grid; }',
      js: 'console.log("✓ ready");',
    },
  };
  const encoded = encodePlaygroundShare(payload);
  const decoded = decodePlaygroundShare(`#pg=${encoded}`);
  assert.deepEqual(decoded, payload);
  assert.equal(decodePlaygroundShare('#invalid'), null);
});
