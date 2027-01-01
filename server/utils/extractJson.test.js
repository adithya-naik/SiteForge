import { test } from 'node:test';
import assert from 'node:assert/strict';
import extractJson from './extractJson.js';

test('parses JSON-escaped HTML and fields following code', () => {
  const response = {
    message: 'Generated',
    code: '<div class="card">Hello</div>\n<script>console.log("hello")</script>',
    metadata: 'complete'
  };

  assert.deepEqual(extractJson(JSON.stringify(response)), response);
});

test('accepts markdown fences around valid JSON', () => {
  const response = { message: 'Generated', code: '<p>Hello</p>' };
  const fenced = '```json\n' + JSON.stringify(response) + '\n```';

  assert.deepEqual(extractJson(fenced), response);
});

test('preserves literal backticks inside the code field', () => {
  const response = { message: 'Generated', code: '<pre>```json\nexample\n```</pre>' };

  assert.deepEqual(extractJson(JSON.stringify(response)), response);
});

test('rejects unescaped HTML quotes followed by another field', () => {
  const malformed = '{"message":"Generated","code":"<div class="card">Hello</div>","metadata":"complete"}';

  assert.equal(extractJson(malformed), null);
});

test('rejects malformed JSON even if the code string itself is escaped', () => {
  const malformed = '{"message":"Generated","code":"<div class=\\"card\\">Hello</div>","metadata":}';

  assert.equal(extractJson(malformed), null);
});

test('rejects a truncated JSON object containing a code field', () => {
  const malformed = '{"message":"Generated","code":"<p>Hello</p>"';

  assert.equal(extractJson(malformed), null);
});

test('returns null for missing or non-string responses', () => {
  for (const input of [null, undefined, '', 42, {}]) {
    assert.equal(extractJson(input), null);
  }
});
