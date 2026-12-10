import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractGoogleDriveId,
  convertGithubUrlToRaw,
  parseYouTubeUrl,
  parseVimeoUrl,
  parseMediaUrl,
} from './mediaUrl';

test('extracts Google Drive ID from standard file/d/ link', () => {
  const url = 'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/view?usp=sharing';
  assert.equal(extractGoogleDriveId(url), '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
});

test('extracts Google Drive ID from open?id= link', () => {
  const url = 'https://drive.google.com/open?id=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms';
  assert.equal(extractGoogleDriveId(url), '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
});

test('converts GitHub blob link to raw.githubusercontent.com', () => {
  const blob = 'https://github.com/facebook/react/blob/main/packages/react/src/React.js';
  const expected = 'https://raw.githubusercontent.com/facebook/react/main/packages/react/src/React.js';
  assert.equal(convertGithubUrlToRaw(blob), expected);
});

test('parses YouTube links to embed URL', () => {
  const watch = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const parsed1 = parseYouTubeUrl(watch);
  assert.equal(parsed1?.embedUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');

  const short = 'https://youtu.be/dQw4w9WgXcQ';
  const parsed2 = parseYouTubeUrl(short);
  assert.equal(parsed2?.embedUrl, 'https://www.youtube.com/embed/dQw4w9WgXcQ');
});

test('parses Vimeo video link', () => {
  const vimeo = 'https://vimeo.com/76979871';
  const parsed = parseVimeoUrl(vimeo);
  assert.equal(parsed?.embedUrl, 'https://player.vimeo.com/video/76979871');
});

test('parseMediaUrl handles Google Drive properly with CDN and embed URLs', () => {
  const driveUrl = 'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/view';
  const res = parseMediaUrl(driveUrl);
  assert.equal(res.isValid, true);
  assert.equal(res.type, 'google-drive');
  assert.equal(res.directUrl, 'https://lh3.googleusercontent.com/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
  assert.equal(res.embedUrl, 'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/preview');
});
