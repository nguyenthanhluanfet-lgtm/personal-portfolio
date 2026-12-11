import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FirestoreAppError,
  formatSafeErrorMessage,
  getFriendlyFirestoreMessage,
  OperationType,
} from './errors';

test('getFriendlyFirestoreMessage returns user-friendly messages without internal leaks', () => {
  const permErr = Object.assign(new Error('Missing or insufficient permissions.'), {
    code: 'permission-denied',
  });
  const msgRead = getFriendlyFirestoreMessage(permErr, OperationType.LIST);
  assert.ok(msgRead.includes('Không đủ quyền'));
  assert.equal(msgRead.includes('insufficient permissions'), false);

  const offlineErr = Object.assign(new Error('Failed to get document because the client is offline.'), {
    code: 'unavailable',
  });
  const msgNet = getFriendlyFirestoreMessage(offlineErr, OperationType.GET);
  assert.ok(msgNet.includes('kết nối'));
});

test('formatSafeErrorMessage strips JSON diagnostics, UIDs, emails, and Firestore paths', () => {
  const rawJsonErr = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'list',
      path: 'showcaseItems',
      authInfo: { userId: 'secret-uid-123', email: 'admin@example.com' },
    })
  );

  const safe = formatSafeErrorMessage(rawJsonErr);
  assert.equal(safe.includes('secret-uid-123'), false);
  assert.equal(safe.includes('admin@example.com'), false);
  assert.equal(safe.includes('showcaseItems'), false);
  assert.equal(safe.includes('authInfo'), false);
  assert.ok(safe.includes('Không đủ quyền'));
});

test('formatSafeErrorMessage preserves FirestoreAppError and explicit validation errors', () => {
  const appErr = new FirestoreAppError('Không đủ quyền thực hiện thao tác dữ liệu.', {
    code: 'permission-denied',
    operationType: OperationType.WRITE,
    isPermissionDenied: true,
  });
  assert.equal(formatSafeErrorMessage(appErr), 'Không đủ quyền thực hiện thao tác dữ liệu.');
  assert.equal(appErr.isPermissionDenied, true);

  const validationErr = new Error('Slug thư mục "iot" đã tồn tại. Vui lòng chọn slug khác.');
  assert.equal(
    formatSafeErrorMessage(validationErr),
    'Slug thư mục "iot" đã tồn tại. Vui lòng chọn slug khác.'
  );

  const invalidArgErr = Object.assign(new Error('Unsupported field value: undefined'), {
    code: 'invalid-argument',
  });
  const invalidMsg = getFriendlyFirestoreMessage(invalidArgErr, OperationType.CREATE);
  assert.ok(invalidMsg.includes('invalid-argument'));
});
