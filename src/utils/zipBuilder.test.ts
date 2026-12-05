import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStarterProjectFiles, crc32, createZipArchive } from './zipBuilder';

test('crc32 matches standard IEEE 802.3 vector for "123456789"', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(crc32(bytes), 0xcbf43926);
});

test('createZipArchive writes valid PKZIP headers and EOCD record', () => {
  const files = buildStarterProjectFiles(
    {
      html: '<h1>Hello</h1>',
      css: 'h1 { color: #10b981; }',
      js: 'console.log("ok");',
    },
    'Test Project'
  );
  const zipBytes = createZipArchive(files);
  const view = new DataView(zipBytes.buffer);

  // Local file header magic PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);

  // End of central directory magic PK\x05\x06 at tail (22 bytes)
  const eocdOffset = zipBytes.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 8, true), files.length);
  assert.equal(view.getUint16(eocdOffset + 10, true), files.length);

  // Embedded file path and HTML content appear intact in stored archive
  const text = new TextDecoder().decode(zipBytes);
  assert.ok(text.includes('w3studio-project/index.html'));
  assert.ok(text.includes('<h1>Hello</h1>'));
  assert.ok(text.includes('w3studio-project/README.md'));
});
