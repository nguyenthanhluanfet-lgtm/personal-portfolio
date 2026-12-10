import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeUrl, sanitizeEmbedUrl } from './sanitizeUrl.ts';

test('allows https and http URLs', () => {
  assert.equal(sanitizeUrl('https://github.com/user/repo'), 'https://github.com/user/repo');
  assert.equal(sanitizeUrl('http://localhost:3000/test'), 'http://localhost:3000/test');
});

test('allows safe relative paths and anchor hashes', () => {
  assert.equal(sanitizeUrl('/projects/demo'), '/projects/demo');
  assert.equal(sanitizeUrl('#work'), '#work');
});

test('blocks protocol-relative URLs', () => {
  assert.equal(sanitizeUrl('//evil.example/payload'), '');
});

test('blocks javascript:, data:, and vbscript: schemes', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('  JaVaScRiPt:alert(document.cookie)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('vbscript:msgbox(1)'), '');
});

test('handles mailto only when explicitly allowed', () => {
  assert.equal(sanitizeUrl('mailto:test@example.com'), '');
  assert.equal(sanitizeUrl('mailto:test@example.com', { allowMailto: true }), 'mailto:test@example.com');
});

test('sanitizeEmbedUrl blocks non-http(s) embed URLs', () => {
  assert.equal(sanitizeEmbedUrl('https://www.youtube.com/embed/abc123'), 'https://www.youtube.com/embed/abc123');
  assert.equal(sanitizeEmbedUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeEmbedUrl('/local'), '');
});
