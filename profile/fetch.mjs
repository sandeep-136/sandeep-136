// Reads his public GitHub numbers with the GraphQL API and writes profile/data/github.json.
// With no token it prints a note and exits cleanly, so a local render still works.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse((await import("node:fs")).readFileSync(join(here, "config.json"), "utf8"));
const token = process.env.GITHUB_TOKEN;

const QUERY = `
query($login: String!) {
  user(login: $login) {
    name
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
      totalCount
      nodes { name stargazerCount primaryLanguage { name } languages(first: 10) { edges { size node { name } } } }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
  }
}`;

function log(msg) { console.log(msg); }

if (!token) {
  log("No GITHUB_TOKEN set: skipping the fetch and leaving any existing data as it is.");
  process.exit(0);
}

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-cards" },
  body: JSON.stringify({ query: QUERY, variables: { login: config.username } }),
});
const payload = await res.json();
if (payload.errors) {
  console.error("GraphQL errors:", JSON.stringify(payload.errors));
  process.exit(1);
}

const user = payload.data.user;
const days = user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays);
const langs = {};
for (const repo of user.repositories.nodes) {
  for (const edge of repo.languages?.edges ?? []) {
    langs[edge.node.name] = (langs[edge.node.name] ?? 0) + edge.size;
  }
}

// Streaks, counted from the calendar rather than guessed.
let current = 0, longest = 0, run = 0, longestEnd = null;
for (const d of days) {
  if (d.contributionCount > 0) {
    run += 1;
    if (run > longest) { longest = run; longestEnd = d.date; }
  } else {
    run = 0;
  }
}
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) current += 1; else break;
}

const out = {
  fetchedAt: new Date().toISOString(),
  followers: user.followers.totalCount,
  repos: user.repositories.totalCount,
  stars: user.repositories.nodes.reduce((n, r) => n + r.stargazerCount, 0),
  commits: user.contributionsCollection.totalCommitContributions,
  prs: user.contributionsCollection.totalPullRequestContributions,
  issues: user.contributionsCollection.totalIssueContributions,
  totalContributions: user.contributionsCollection.contributionCalendar.totalContributions,
  currentStreak: current,
  longestStreak: longest,
  longestStreakEnd: longestEnd,
  days,
  languages: Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, size]) => ({ name, size })),
};

mkdirSync(join(here, "data"), { recursive: true });
writeFileSync(join(here, "data", "github.json"), JSON.stringify(out, null, 1));
log(`Wrote profile/data/github.json: ${out.totalContributions} contributions, ${out.repos} repos, ${out.stars} stars.`);
