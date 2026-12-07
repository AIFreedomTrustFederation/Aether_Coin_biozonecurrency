#!/usr/bin/env node
// AIFT-SECURITY-01 release gate: production may deploy a commit only after GitHub's
// CodeQL default-setup analyses for that exact commit completed successfully and no
// open critical code-scanning alert exists on the default branch.
// Env: GITHUB_TOKEN (checks:read, security-events:read), GITHUB_REPOSITORY, TARGET_SHA.
// Optional: CODEQL_REQUIRED (comma list), CODEQL_TIMEOUT_SECONDS, CODEQL_POLL_SECONDS.
const { GITHUB_TOKEN, GITHUB_REPOSITORY, TARGET_SHA } = process.env;
if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !/^[0-9a-f]{40}$/.test(TARGET_SHA || '')) {
  console.error('GITHUB_TOKEN, GITHUB_REPOSITORY and a 40-hex TARGET_SHA are required');
  process.exit(2);
}
const required = (process.env.CODEQL_REQUIRED || 'Analyze (javascript-typescript),Analyze (actions)')
  .split(',').map(s => s.trim()).filter(Boolean);
const timeoutMs = Number(process.env.CODEQL_TIMEOUT_SECONDS || 2400) * 1000;
const pollMs = Number(process.env.CODEQL_POLL_SECONDS || 30) * 1000;
const api = `https://api.github.com/repos/${GITHUB_REPOSITORY}`;
const headers = { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };

async function getJson(url) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`GET ${new URL(url).pathname} -> ${res.status}`);
  return res.json();
}

async function checkRuns() {
  const runs = [];
  for (let page = 1; page <= 5; page++) {
    const body = await getJson(`${api}/commits/${TARGET_SHA}/check-runs?per_page=100&page=${page}`);
    runs.push(...body.check_runs);
    if (body.check_runs.length < 100) break;
  }
  return runs;
}

const deadline = Date.now() + timeoutMs;
let latest = new Map();
for (;;) {
  const runs = await checkRuns();
  latest = new Map();
  for (const run of runs) {
    if (!required.includes(run.name)) continue;
    const prev = latest.get(run.name);
    if (!prev || new Date(run.started_at) > new Date(prev.started_at)) latest.set(run.name, run);
  }
  const failed = [...latest.values()].filter(r => r.status === 'completed' && r.conclusion !== 'success');
  if (failed.length) {
    console.error('CodeQL analysis did not succeed: ' + failed.map(r => `${r.name}=${r.conclusion}`).join(', '));
    process.exit(1);
  }
  const done = required.every(n => latest.get(n)?.status === 'completed');
  if (done) break;
  if (Date.now() > deadline) {
    console.error('Timed out waiting for CodeQL analyses: ' + required.filter(n => latest.get(n)?.status !== 'completed').join(', '));
    process.exit(1);
  }
  console.log(`Waiting for CodeQL on ${TARGET_SHA.slice(0, 12)}: ` + required.map(n => `${n}=${latest.get(n)?.status ?? 'not started'}`).join(', '));
  await new Promise(r => setTimeout(r, pollMs));
}

const critical = await getJson(`${api}/code-scanning/alerts?state=open&severity=critical&per_page=100`);
if (critical.length) {
  console.error(`Open critical code-scanning alerts block release: ${critical.map(a => '#' + a.number).join(', ')}`);
  process.exit(1);
}
const high = await getJson(`${api}/code-scanning/alerts?state=open&severity=high&per_page=100`);
console.log(`CodeQL gate passed for ${TARGET_SHA}: ${required.join(', ')} succeeded; 0 open critical alerts; ${high.length} open high alerts (reported, non-blocking).`);
if (process.env.GITHUB_STEP_SUMMARY) {
  const fs = await import('node:fs');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### CodeQL release gate\n- Commit: \`${TARGET_SHA}\`\n- Analyses: ${required.join(', ')}: success\n- Open critical alerts: 0\n- Open high alerts: ${high.length} (non-blocking)\n`);
}
