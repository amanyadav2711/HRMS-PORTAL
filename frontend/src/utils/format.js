export const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(`${value}T12:00:00`),
      )
    : '—';
// Backend LocalDateTime has no zone. Display the supplied wall-clock time;
// never imply UTC or silently shift it into the browser's time zone.
export const formatTime = (value) => (value ? value.slice(11, 16) : '—');
export const formatNumber = (value) => new Intl.NumberFormat('en-IN').format(value);
export const formatCurrency = (value, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value);
