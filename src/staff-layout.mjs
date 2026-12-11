// Geometry for a 5-line percussion staff. Positions count half-steps up from
// the bottom line; a staff's `top` is the y of position 10 (the ledger line).
export const STAFF = {
  margin: 24,
  clefWidth: 56,
  step: 44,
  halfSpace: 7,
  mainTop: 92,
  keyGap: 76,
  keyColumn: 92,
  bottomPadding: 46,
  linePositions: [0, 2, 4, 6, 8],
  beatsPerBar: 4,
};

export const positionY = (position, top) => top + (10 - position) * STAFF.halfSpace;
export const staffBottom = (top) => positionY(0, top);

export const notesLeft = () => STAFF.margin + STAFF.clefWidth;
export const stepX = (step) => notesLeft() + step * STAFF.step + STAFF.step / 2;
export const staffRight = (steps) => notesLeft() + steps * STAFF.step + 12;

export const keyTop = () => staffBottom(STAFF.mainTop) + STAFF.keyGap;
export const keyX = (index) => STAFF.margin + index * STAFF.keyColumn + STAFF.keyColumn / 2;

export function staffSize(steps) {
  const width = staffRight(steps) + STAFF.margin;
  const height = staffBottom(keyTop()) + STAFF.bottomPadding + 24;
  return { width, height };
}
