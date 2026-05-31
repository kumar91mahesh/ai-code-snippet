/** Format an ISO date as a short relative string, e.g. "3d ago". */
export function timeAgo(iso?: string | null): string {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';

  const seconds = Math.floor((Date.now() - then) / 1000);
  if (seconds < 60) return 'just now';

  const units: [number, string][] = [
    [60, 'm'],
    [60, 'h'],
    [24, 'd'],
    [7, 'w'],
  ];

  let value = seconds / 60; // minutes
  let label = 'm';
  for (let i = 1; i < units.length; i++) {
    const [divisor, nextLabel] = units[i];
    if (value < divisor) break;
    value /= divisor;
    label = nextLabel;
  }

  return `${Math.floor(value)}${label} ago`;
}
