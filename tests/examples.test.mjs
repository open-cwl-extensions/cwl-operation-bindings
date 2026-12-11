import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { uppercase, uppercaseFile } from '../docs/examples/text.mjs';

test('named string input and output', () => {
  assert.deepEqual(uppercase({ text: 'Hello, CWL!' }), { result: 'HELLO, CWL!' });
  assert.deepEqual(uppercase({ text: '' }), { result: '' });
});

test('native File in and File out', async () => {
  const document = new File(['hello\nworld'], 'example.txt', { type: 'text/plain' });
  const { result } = await uppercaseFile({ document });
  assert.ok(result instanceof File);
  assert.equal(result.name, 'example.txt');
  assert.equal(result.type, 'text/plain');
  assert.equal(await result.text(), 'HELLO\nWORLD');
});

test('examples refer to the documented module and export', async () => {
  const module = await import('../docs/examples/text.mjs');
  for (const [file, name] of [['uppercase.cwl', 'uppercase'], ['uppercase-file.cwl', 'uppercaseFile']]) {
    const text = await readFile(new URL('../docs/examples/' + file, import.meta.url), 'utf8');
    assert.match(text, /^class: Operation$/m);
    assert.ok(text.includes('https://open-cwl-extensions.github.io/cwl-operation-bindings/#'));
    assert.ok(text.includes('binding:ECMAScriptModuleWorker:'));
    assert.ok(text.includes('module: text.mjs'));
    assert.ok(text.includes('export: ' + name));
    assert.equal(typeof module[name], 'function');
  }
});
