import test from 'node:test';
import assert from 'node:assert/strict';
import { gatewayOrigin } from '../src/api/config.js';
import { normalizeApiError, ApiError } from '../src/api/errors.js';
import { formatTime } from '../src/utils/format.js';
import { attendanceRecords, attendanceSummary, gatewayHealth } from '../src/api/contracts.js';

test('unexpected successful responses cannot be presented as zero records or healthy services', () => {
  assert.deepEqual(attendanceRecords([]), []);
  assert.throws(() => attendanceRecords('<html>SPA fallback</html>'), { code: 'INVALID_RESPONSE' });
  assert.throws(() => attendanceRecords([null]), { code: 'INVALID_RESPONSE' });
  assert.throws(() => attendanceSummary({ presentDays: '0' }), { code: 'INVALID_RESPONSE' });
  assert.throws(() => gatewayHealth({}), { code: 'INVALID_RESPONSE' });
  assert.equal(
    attendanceSummary({ employeeId: 12, month: 12, year: 2026, presentDays: 0 }).presentDays,
    0,
  );
});

test('gateway accepts origins and rejects duplicate prefix / secret-bearing URLs', () => {
  assert.equal(gatewayOrigin(''), '');
  assert.equal(gatewayOrigin(' http://localhost:8080/ '), 'http://localhost:8080');
  for (const url of [
    'http://localhost:8080/v1',
    'http://localhost:8080/api/',
    'https://user:password@example.invalid',
    'ftp://example.invalid',
    'https://example.invalid?token=x',
    'https://example.invalid/#x',
  ])
    assert.throws(() => gatewayOrigin(url));
});
test('handles actual message errors, empty 404s, plain text, and ProblemDetail', () => {
  assert.equal(
    normalizeApiError({ response: { status: 400, data: { message: 'Email already registered' } } })
      .message,
    'Email already registered',
  );
  assert.match(
    normalizeApiError({ response: { status: 404, data: '' } }).message,
    /record or gateway route/,
  );
  assert.equal(
    normalizeApiError({ response: { status: 404, data: 'Employee not found' } }).message,
    'Employee not found',
  );
  assert.equal(
    normalizeApiError({
      response: { status: 409, data: { detail: 'Employee has already checked out' } },
    }).message,
    'Employee has already checked out',
  );
});
test('does not leak 5xx internals or HTML proxy responses', () => {
  const error = normalizeApiError({
    response: { status: 500, data: { message: 'Sensitive database trace' } },
  });
  assert.equal(error.code, 'SERVICE_UNAVAILABLE');
  assert.doesNotMatch(error.message, /Sensitive/);
  assert.doesNotMatch(
    normalizeApiError({ response: { status: 404, data: '<html>Proxy exception</html>' } }).message,
    /html/,
  );
});
test('normalizes timeout, network failure and cancellation without losing known ApiError', () => {
  assert.match(normalizeApiError({ code: 'ECONNABORTED' }).message, /too long/);
  assert.equal(normalizeApiError({}).code, 'NETWORK_ERROR');
  assert.equal(normalizeApiError({ code: 'ERR_CANCELED' }).code, 'CANCELED');
  const existing = new ApiError('Known error');
  assert.equal(normalizeApiError(existing), existing);
});
test('preserves zone-less backend clock values', () => {
  assert.equal(formatTime('2026-12-04T09:35:22'), '09:35');
  assert.equal(formatTime(null), '—');
});
