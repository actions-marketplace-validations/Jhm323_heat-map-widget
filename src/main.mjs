import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { readInputs } from "./inputs.mjs";
import { fetchContributionWeeks } from "./contributions.mjs";
import { buildRhythmGrid } from "./rhythm-grid.mjs";
import { renderStaffSvg } from "./staff-svg.mjs";

async function main() {
  const { username, token, output, weeks, title } = readInputs();
  const calendar = await fetchContributionWeeks(username, token);
  const svg = renderStaffSvg(buildRhythmGrid(calendar, weeks), { title });
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, svg);
  console.log(`Wrote ${output} (${weeks} weeks for ${username}).`);
}

main().catch((error) => {
  console.error(`::error::${error.message}`);
  process.exit(1);
});
