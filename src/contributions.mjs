const GRAPHQL_URL = "https://api.github.com/graphql";

const CONTRIBUTIONS_QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date weekday contributionCount } }
      }
    }
  }
}`;

export async function fetchContributionWeeks(username, token, fetchImpl = fetch) {
  const response = await fetchImpl(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "commit-rhythm",
    },
    body: JSON.stringify({ query: CONTRIBUTIONS_QUERY, variables: { login: username } }),
  });
  if (!response.ok) {
    throw new Error(`GitHub contribution calendar request failed: ${response.status}`);
  }
  const body = await response.json();
  const weeks = body?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(weeks)) {
    const reason = body?.errors?.[0]?.message ?? "no contribution calendar in the response";
    throw new Error(`Could not read contributions for "${username}": ${reason}`);
  }
  return weeks;
}
