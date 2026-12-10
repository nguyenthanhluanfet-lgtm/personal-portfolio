import test from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from './slugify';

test('converts standard English string to slug', () => {
  assert.equal(slugify('Smart Home System 2026'), 'smart-home-system-2026');
});

test('normalizes complex Vietnamese diacritics properly', () => {
  assert.equal(
    slugify('Bộ điều khiển nhiệt độ phòng'),
    'bo-dieu-khien-nhiet-do-phong'
  );
  assert.equal(
    slugify('Thiết kế hoạt động học tập STEM'),
    'thiet-ke-hoat-dong-hoc-tap-stem'
  );
  assert.equal(
    slugify('Đại học Sư phạm Hà Nội'),
    'dai-hoc-su-pham-ha-noi'
  );
});

test('handles special characters and multiple spaces', () => {
  assert.equal(slugify('Arduino & ESP32: Live / Monitor #1'), 'arduino-esp32-live-monitor-1');
  assert.equal(slugify('   hello    world   '), 'hello-world');
});

test('handles empty or blank string', () => {
  assert.equal(slugify(''), '');
});
