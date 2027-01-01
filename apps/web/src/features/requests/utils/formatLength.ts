export function formatLength(seconds: number | null) {
  if (seconds === null) return 'Unknown length';
  const rest = String(seconds % 60).padStart(2, '0');
  return `${Math.floor(seconds / 60)}:${rest}`;
}
