import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchContributionWeeks } from "../src/contributions.mjs";

const respond = (body, ok = true, status = 200) => async () => ({ ok, status, json: async () => body });

test("returns the weeks from the contribution calendar", async () => {
  const weeks = [{ contributionDays: [] }];
  const body = { data: { user: { contributionsCollection: { contributionCalendar: { weeks } } } } };
  assert.deepEqual(await fetchContributionWeeks("octocat", "t", respond(body)), weeks);
});

test("sends the token and username", async () => {
  let request;
  const fetchImpl = async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ data: { user: { contributionsCollection: { contributionCalendar: { weeks: [] } } } } }) };
  };
  await fetchContributionWeeks("octocat", "secret", fetchImpl);
  assert.equal(request.options.headers.Authorization, "Bearer secret");
  assert.equal(JSON.parse(request.options.body).variables.login, "octocat");
});

test("explains HTTP and GraphQL errors", async () => {
  await assert.rejects(fetchContributionWeeks("octocat", "t", respond({}, false, 401)), /401/);
  const missing = { data: { user: null }, errors: [{ message: "Could not resolve to a User" }] };
  await assert.rejects(fetchContributionWeeks("nobody", "t", respond(missing)), /Could not resolve to a User/);
});
