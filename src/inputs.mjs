import { isAbsolute, normalize } from "node:path";

const USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const DEFAULTS = { output: "commit-rhythm.svg", weeks: "16", title: "COMMIT RHYTHM" };

// GitHub passes action inputs as INPUT_<NAME> environment variables.
function readInput(env, name) {
  const value = env[`INPUT_${name.toUpperCase()}`];
  return value === undefined || value.trim() === "" ? DEFAULTS[name] : value.trim();
}

function parseUsername(value) {
  if (!value || !USERNAME_PATTERN.test(value)) {
    throw new Error(`"username" must be a GitHub username; got "${value ?? ""}".`);
  }
  return value;
}

function parseWeeks(value) {
  const weeks = Number(value);
  if (!Number.isInteger(weeks) || weeks < 4 || weeks > 52) {
    throw new Error(`"weeks" must be a whole number from 4 to 52; got "${value}".`);
  }
  return weeks;
}

function parseOutput(value) {
  const path = normalize(value);
  if (isAbsolute(path) || path.startsWith("..") || !path.endsWith(".svg")) {
    throw new Error(`"output" must be a relative path inside the repo ending in .svg; got "${value}".`);
  }
  return path;
}

function parseTitle(value) {
  if (value.length > 40) throw new Error(`"title" must be 40 characters or fewer.`);
  return value;
}

export function readInputs(env = process.env) {
  const token = readInput(env, "token");
  if (!token) throw new Error(`"token" is required; pass \${{ secrets.GITHUB_TOKEN }}.`);
  return {
    username: parseUsername(readInput(env, "username")),
    token,
    output: parseOutput(readInput(env, "output")),
    weeks: parseWeeks(readInput(env, "weeks")),
    title: parseTitle(readInput(env, "title")),
  };
}
