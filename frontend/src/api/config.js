export function gatewayOrigin(value = '') {
  if (!value.trim()) return '';
  const url = new URL(value.trim());
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'API gateway must be an HTTP(S) origin without credentials, a path, query, or fragment.',
    );
  }
  return url.origin;
}
