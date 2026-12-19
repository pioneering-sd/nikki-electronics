export function summarize(ratings: Record<number, number>) {
  const entries = Object.entries(ratings);
  const count = entries.reduce((sum, [, number]) => sum + number, 0);
  const total = entries.reduce((sum, [stars, number]) => sum + Number(stars) * number, 0);
  return { count, average: count === 0 ? 0 : total / count };
}
