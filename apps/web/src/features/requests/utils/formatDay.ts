export function formatDay(date: Date) {
  const startOfDay = (value: Date) => new Date(value).setHours(0, 0, 0, 0);
  const days = Math.round(
    (startOfDay(new Date()) - startOfDay(date)) / (24 * 60 * 60 * 1000),
  );

  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}
