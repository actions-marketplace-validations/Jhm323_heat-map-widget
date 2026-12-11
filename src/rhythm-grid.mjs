// Each weekday plays one voice. GitHub numbers weekdays Sunday = 0.
// `position` counts half-steps up from the bottom staff line (0 = bottom line,
// 8 = top line, 10 = the ledger line above), following standard drum notation.
export const VOICES = [
  { weekday: 1, label: "Kick", position: 1, head: "note" },
  { weekday: 4, label: "Floor tom", position: 3, head: "note" },
  { weekday: 2, label: "Snare", position: 5, head: "note" },
  { weekday: 5, label: "Tom 1", position: 7, head: "note" },
  { weekday: 6, label: "Ride", position: 8, head: "x" },
  { weekday: 3, label: "Hi-hat", position: 9, head: "x" },
  { weekday: 0, label: "Crash", position: 10, head: "x", ledger: true },
];

export const VELOCITY_LEVELS = 4;

function velocity(count, max) {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(VELOCITY_LEVELS, Math.ceil((count / max) * VELOCITY_LEVELS));
}

function countsByWeekday(week) {
  const counts = new Map();
  for (const day of week.contributionDays ?? []) counts.set(day.weekday, day.contributionCount);
  return counts;
}

export function buildRhythmGrid(weeks, steps = 16) {
  const recent = weeks.slice(-steps).map(countsByWeekday);
  const max = Math.max(0, ...recent.flatMap((counts) => [...counts.values()]));
  const rows = VOICES.map((voice) =>
    recent.map((counts) => {
      const count = counts.get(voice.weekday) ?? 0;
      return { count, level: velocity(count, max) };
    }),
  );
  const total = recent.reduce((sum, counts) => sum + [...counts.values()].reduce((a, b) => a + b, 0), 0);
  return { rows, steps: recent.length, total };
}
