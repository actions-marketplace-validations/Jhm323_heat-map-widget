import { STAFF, positionY } from "./staff-layout.mjs";

// Small drawing helpers shared by the main staff and the key.

export function staffLines(x1, x2, top) {
  return STAFF.linePositions
    .map((p) => {
      const y = positionY(p, top);
      return `<line x1="${x1}" x2="${x2}" y1="${y}" y2="${y}" class="staff"/>`;
    })
    .join("");
}

export function notehead(voice, x, y, color, opacity = 1) {
  const ledger = voice.ledger ? `<line x1="${x - 10}" x2="${x + 10}" y1="${y}" y2="${y}" class="ledger"/>` : "";
  if (voice.head === "x") {
    const r = 5;
    return `${ledger}<path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x - r} ${y + r}L${x + r} ${y - r}" stroke="${color}" stroke-opacity="${opacity}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return `${ledger}<ellipse cx="${x}" cy="${y}" rx="6.6" ry="4.8" transform="rotate(-20 ${x} ${y})" fill="${color}" fill-opacity="${opacity}"/>`;
}

export function stem(x, lowY, highY, color) {
  const stemX = x + 6;
  return `<line x1="${stemX}" x2="${stemX}" y1="${lowY}" y2="${highY - 30}" stroke="${color}" stroke-width="1.6"/>`;
}

// A simple quarter-rest squiggle centered on the middle line.
export function quarterRest(x, top) {
  const y = positionY(4, top);
  return `<path d="M${x - 2} ${y - 12}L${x + 3} ${y - 5}L${x - 2} ${y + 1}L${x + 3} ${y + 7}C${x - 3} ${y + 5} ${x - 3} ${y + 11} ${x + 1} ${y + 13}" class="rest"/>`;
}

export function percussionClef(x, top, color) {
  const y = positionY(6, top);
  const height = positionY(2, top) - y;
  return `<rect x="${x}" y="${y}" width="4" height="${height}" fill="${color}"/><rect x="${x + 9}" y="${y}" width="4" height="${height}" fill="${color}"/>`;
}
