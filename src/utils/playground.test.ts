import test from 'node:test';
import assert from 'node:assert/strict';
import { compilePlaygroundDocument, formatConsoleValue, PLAYGROUND_MESSAGE_SOURCE } from './playground';

test('formatConsoleValue formats primitives, objects, and errors cleanly', () => {
  assert.equal(formatConsoleValue('hello'), 'hello');
  assert.equal(formatConsoleValue(42), '42');
  assert.equal(formatConsoleValue(null), 'null');
  assert.equal(formatConsoleValue(undefined), 'undefined');
  assert.equal(formatConsoleValue({ ok: true }), '{"ok":true}');
  assert.equal(formatConsoleValue(new Error('Boom')), 'Error: Boom');
});

test('compilePlaygroundDocument embeds HTML, CSS, JS, storage shim, and escapes closing tags', () => {
  const doc = compilePlaygroundDocument({
    html: '<main id="root">Hi</main>',
    css: 'body { color: white; } /* </style> */',
    js: 'const s = "</script>"; console.log(s);',
    channelId: 'chan-1',
  });

  assert.ok(doc.includes('<main id="root">Hi</main>'));
  assert.ok(doc.includes('body { color: white; }'));
  assert.ok(doc.includes(PLAYGROUND_MESSAGE_SOURCE));
  assert.ok(doc.includes('chan-1'));
  assert.ok(doc.includes('<\\/script>'));
  assert.ok(doc.includes('<\\/style>'));
  assert.ok(doc.includes('localStorage'));
});

test('compilePlaygroundDocument extends complete HTML documents cleanly without nesting html tags', () => {
  const doc = compilePlaygroundDocument({
    html: '<!doctype html><html><head><title>Doc</title></head><body><h1>One</h1></body></html>',
    css: 'h1 { color: #10b981; }',
    js: 'console.log("ready");',
    channelId: 'chan-2',
  });

  assert.equal((doc.match(/<html/gi) || []).length, 1);
  assert.ok(doc.includes('<title>Doc</title>'));
  assert.ok(doc.includes('h1 { color: #10b981; }'));
  assert.ok(doc.includes('console.log("ready")'));
});
