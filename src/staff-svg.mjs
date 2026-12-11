import { VOICES } from "./rhythm-grid.mjs";
import { STAFF, positionY, staffBottom, notesLeft, stepX, staffRight, keyTop, keyX, staffSize } from "./staff-layout.mjs";
import { staffLines, notehead, stem, quarterRest, percussionClef } from "./notation.mjs";
import { escapeXml } from "./svg.mjs";

const COLORS = { panel: "#1c1b1f", line: "#6a655d", ink: "#f4f1ea", text: "#bdb8ad", muted: "#6f6a62" };
// One color per bar, like the step groups on a drum machine.
const BAR_COLORS = ["#e4572e", "#f3a712", "#f2dc8c", "#f4f1ea"];
const LEVEL_OPACITY = [0, 0.45, 0.7, 0.88, 1];
const SECONDS_PER_STEP = 0.25;
const SECOND_OFFSET = 12;

const STYLE = `text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${COLORS.text}}
.title{font-size:15px;font-weight:700;letter-spacing:3px}.label{font-size:11px}
.step{font-size:10px;fill:${COLORS.muted}}.caption{font-size:11px;fill:${COLORS.muted}}
.time{font-size:20px;font-weight:700;fill:${COLORS.ink}}
.staff{stroke:${COLORS.line};stroke-width:1.3;stroke-dasharray:7 5}
.ledger{stroke:${COLORS.line};stroke-width:1.3}.bar{stroke:${COLORS.line};stroke-width:1.3}
.rest{fill:none;stroke:${COLORS.muted};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}`;

function barLines(steps, top) {
  const y1 = positionY(8, top);
  const y2 = staffBottom(top);
  const line = (x) => `<line x1="${x}" x2="${x}" y1="${y1}" y2="${y2}" class="bar"/>`;
  const lines = [];
  for (let step = STAFF.beatsPerBar; step < steps; step += STAFF.beatsPerBar) lines.push(line(notesLeft() + step * STAFF.step));
  const end = staffRight(steps);
  lines.push(line(end - 5), `<rect x="${end - 3}" y="${y1}" width="3" height="${y2 - y1}" fill="${COLORS.line}"/>`);
  return lines.join("");
}

function clefAndTime(top) {
  const x = STAFF.margin + 6;
  const timeX = x + 34;
  return percussionClef(x, top, COLORS.ink) +
    `<text x="${timeX}" y="${positionY(4, top) - 2}" class="time" text-anchor="middle">4</text>` +
    `<text x="${timeX}" y="${positionY(0, top) - 2}" class="time" text-anchor="middle">4</text>`;
}

// Notes a step apart can't share a side of the stem, so every other one in a
// run of seconds moves to the right, as in printed music.
export function headOffsets(positions) {
  let previous = null;
  let shifted = false;
  return positions.map((position) => {
    shifted = previous !== null && position - previous === 1 && !shifted;
    previous = position;
    return shifted ? SECOND_OFFSET : 0;
  });
}

function renderColumn(grid, step, top) {
  const x = stepX(step);
  const notes = VOICES.map((voice, row) => ({ voice, cell: grid.rows[row][step] })).filter(({ cell }) => cell.level > 0);
  if (notes.length === 0) return quarterRest(x, top);
  const color = BAR_COLORS[Math.floor(step / STAFF.beatsPerBar) % BAR_COLORS.length];
  const ys = notes.map(({ voice }) => positionY(voice.position, top));
  const xs = headOffsets(notes.map(({ voice }) => voice.position)).map((offset) => x + offset);
  const heads = notes.map(({ voice, cell }, i) =>
    `<g><title>${escapeXml(voice.label)}: ${cell.count} contributions</title>${notehead(voice, xs[i], ys[i], color, LEVEL_OPACITY[cell.level])}</g>`,
  );
  return stem(x, Math.max(...ys), Math.min(...ys), color) + heads.join("");
}

function beatNumbers(steps, top) {
  const y = positionY(10, top) - 40;
  return Array.from({ length: steps }, (_, step) =>
    `<text x="${stepX(step)}" y="${y}" class="step" text-anchor="middle">${step + 1}</text>`,
  ).join("");
}

function playhead(steps, top) {
  const xs = Array.from({ length: steps }, (_, step) => notesLeft() + step * STAFF.step).join(";");
  const y = positionY(10, top) - 52;
  const height = staffBottom(top) + 12 - y;
  return `<rect y="${y}" width="${STAFF.step}" height="${height}" rx="6" fill="#ffffff" fill-opacity="0.07">` +
    `<animate attributeName="x" values="${xs}" dur="${steps * SECONDS_PER_STEP}s" calcMode="discrete" repeatCount="indefinite"/></rect>`;
}

function mainStaff(grid) {
  const top = STAFF.mainTop;
  const columns = Array.from({ length: grid.steps }, (_, step) => renderColumn(grid, step, top)).join("");
  return beatNumbers(grid.steps, top) + playhead(grid.steps, top) + staffLines(STAFF.margin, staffRight(grid.steps), top) +
    barLines(grid.steps, top) + clefAndTime(top) + columns;
}

function key() {
  const top = keyTop();
  const right = keyX(VOICES.length - 1) + STAFF.keyColumn / 2;
  const labelY = staffBottom(top) + 24;
  const entries = VOICES.map((voice, i) => {
    const x = keyX(i);
    const y = positionY(voice.position, top);
    return stem(x, y, y, COLORS.ink) + notehead(voice, x, y, COLORS.ink) +
      `<text x="${x}" y="${labelY}" class="label" text-anchor="middle">${escapeXml(voice.label)}</text>`;
  });
  return `<text x="${STAFF.margin}" y="${positionY(10, top) - 38}" class="step">KEY</text>` +
    staffLines(STAFF.margin, right, top) + entries.join("");
}

export function renderStaffSvg(grid, { title = "COMMIT RHYTHM" } = {}) {
  const { width, height } = staffSize(grid.steps);
  const caption = `last ${grid.steps} weeks · 1 beat = 1 week · ${grid.total} contributions`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="rhythm-title rhythm-desc">
<title id="rhythm-title">${escapeXml(title)}</title>
<desc id="rhythm-desc">GitHub contributions written as a drum part on a percussion staff: ${escapeXml(caption)}.</desc>
<style>${STYLE}</style>
<rect width="${width}" height="${height}" rx="14" fill="${COLORS.panel}"/>
<text x="${STAFF.margin}" y="30" class="title">${escapeXml(title)}</text>
${mainStaff(grid)}
${key()}
<text x="${STAFF.margin}" y="${height - 16}" class="caption">${escapeXml(caption)}</text>
</svg>
`;
}
