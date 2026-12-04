export class ApiError extends Error {
  constructor(message, { status = null, code = 'REQUEST_FAILED', fields = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) return error;
  if (error.code === 'ERR_CANCELED') return new ApiError('Request canceled.', { code: 'CANCELED' });
  const status = error.response?.status;
  if (!status)
    return new ApiError(
      error.code === 'ECONNABORTED'
        ? 'The gateway took too long to respond. Please try again.'
        : 'Cannot reach the API gateway. Check that your backend is running.',
      { code: 'NETWORK_ERROR' },
    );
  const defaults = {
    400: 'Please check the submitted values.',
    401: 'The credentials could not be verified.',
    403: 'This request is not allowed.',
    404: 'The requested record or gateway route was not found.',
    409: 'This operation conflicts with an existing record.',
  };
  // Never display server stack traces, HTML proxy pages, or raw 5xx content.
  const data = error.response.data;
  const detail = typeof data === 'string' ? data : data?.message || data?.detail;
  const safeDetail =
    typeof detail === 'string' && detail.length <= 240 && !/[<>\r\n]/.test(detail) ? detail : null;
  return new ApiError(
    status >= 500
      ? 'The service is unavailable. Please try again shortly.'
      : safeDetail || defaults[status] || 'The request could not be completed.',
    {
      status,
      code: status >= 500 ? 'SERVICE_UNAVAILABLE' : 'REQUEST_FAILED',
      fields:
        status === 400 && data?.errors && typeof data.errors === 'object'
          ? Object.fromEntries(
              Object.entries(data.errors).filter(
                ([, value]) => typeof value === 'string' && value.length < 240,
              ),
            )
          : {},
    },
  );
}
