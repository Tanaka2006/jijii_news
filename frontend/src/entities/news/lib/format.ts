/** "2026/03/26" → "3月26日" */
export function formatNewsDate(timestamp: string): string {
  const match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(timestamp);
  if (!match) return timestamp;
  return `${Number(match[2])}月${Number(match[3])}日`;
}
