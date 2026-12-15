#!/usr/bin/env node
/**
 * Exporta dados reais dos repositórios públicos do GitHub para o site estático.
 * Gera site/data/live.json no shape consumido pelo dashboard (site/index.html).
 *
 * Env:
 *   GITHUB_OWNER / GITHUB_REPOSITORY_OWNER (default: repo owner, fallback notvictornw)
 *   GITHUB_TOKEN  (opcional; no GitHub Actions usar secrets.GITHUB_TOKEN)
 *   MAX_REPOS     (default: 12)
 *   STALE_PR_DAYS (default: 7)
 *   STALE_ISSUE_DAYS (default: 14)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'site', 'data', 'live.json');

const OWNER = process.env.GITHUB_OWNER || process.env.GITHUB_REPOSITORY_OWNER || (process.env.GITHUB_REPOSITORY || '').split('/')[0] || 'notvictornw';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const MAX_REPOS = Math.max(1, Number(process.env.MAX_REPOS || 12));
const STALE_PR_DAYS = Math.max(1, Number(process.env.STALE_PR_DAYS || 7));
const STALE_ISSUE_DAYS = Math.max(1, Number(process.env.STALE_ISSUE_DAYS || 14));

const API = 'https://api.github.com';

function headers() {
  const h = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': 'git-notifier-site-export',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (TOKEN) h.Authorization = `Bearer ${TOKEN}`;
  return h;
}

async function gh(url) {
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} ${res.statusText} for ${url}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function ghSafe(url, fallback) {
  try { return await gh(url); } catch (err) { console.warn(`[warn] ${err.message}`); return fallback; }
}

function daysSince(iso) {
  if (!iso) return 0;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return 0;
  return Math.floor((Date.now() - t) / (24 * 60 * 60 * 1000));
}

function pick(obj, keys) {
  const out = {};
  for (const k of keys) out[k] = obj[k];
  return out;
}

async function listPublicRepos(owner) {
  const repos = await gh(`${API}/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner&sort=pushed`);
  return (Array.isArray(repos) ? repos : [])
    .filter(r => !r.private && !r.archived)
    .slice(0, MAX_REPOS);
}

async function buildReport(repo) {
  const owner = repo.owner.login;
  const name = repo.name;
  const full = `${owner}/${name}`;
  const base = `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

  const [pulls, issuesRaw, runsRaw] = await Promise.all([
    ghSafe(`${base}/pulls?state=open&per_page=50&sort=updated&direction=desc`, []),
    ghSafe(`${base}/issues?state=open&per_page=50&sort=updated&direction=desc`, []),
    ghSafe(`${base}/actions/runs?per_page=15`, { workflow_runs: [] })
  ]);

  const openPrs = (Array.isArray(pulls) ? pulls : []).map(pr => ({
    number: pr.number,
    title: pr.title || '',
    url: pr.html_url || '',
    author: pr.user?.login || 'unknown',
    createdAt: pr.created_at,
    updatedAt: pr.updated_at,
    ageDays: daysSince(pr.created_at),
    idleDays: daysSince(pr.updated_at),
    draft: !!pr.draft
  }));

  const stalePrs = openPrs.filter(pr => pr.idleDays >= STALE_PR_DAYS);

  // issues endpoint also returns PRs; filter them out
  const pureIssues = (Array.isArray(issuesRaw) ? issuesRaw : [])
    .filter(i => !i.pull_request)
    .map(i => ({
      number: i.number,
      title: i.title || '',
      url: i.html_url || '',
      author: i.user?.login || 'unknown',
      createdAt: i.created_at,
      updatedAt: i.updated_at,
      ageDays: daysSince(i.created_at),
      idleDays: daysSince(i.updated_at),
      labels: (i.labels || []).map(l => (typeof l === 'string' ? l : l.name)).filter(Boolean),
      assignees: (i.assignees || []).map(a => a.login).filter(Boolean),
      comments: i.comments || 0
    }));

  const staleIssues = pureIssues.filter(i => i.idleDays >= STALE_ISSUE_DAYS);
  const unlabeledIssues = pureIssues.filter(i => !i.labels || i.labels.length === 0);
  const noAssigneeIssues = pureIssues.filter(i => !i.assignees || i.assignees.length === 0);

  const runs = Array.isArray(runsRaw?.workflow_runs) ? runsRaw.workflow_runs : [];
  const recentRuns = runs.slice(0, 10).map(r => ({
    id: r.id,
    name: r.name || r.display_title || 'workflow',
    branch: r.head_branch || '',
    status: r.status || '',
    conclusion: r.conclusion || '',
    url: r.html_url || '',
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    actor: r.actor?.login || r.triggering_actor?.login || ''
  }));

  const failingConclusions = new Set(['failure', 'timed_out', 'cancelled', 'action_required', 'startup_failure']);
  const failingRuns = recentRuns.filter(r => failingConclusions.has(r.conclusion));

  let score = 100;
  score -= Math.min(30, stalePrs.length * 5);
  score -= Math.min(20, staleIssues.length * 3);
  score -= Math.min(20, failingRuns.slice(0, 5).length * 5);
  score -= Math.min(15, unlabeledIssues.length * 2);
  score -= Math.min(15, noAssigneeIssues.length);
  score = Math.max(0, Math.min(100, score));

  return {
    repo: full,
    generatedAt: new Date().toISOString(),
    score,
    info: {
      description: repo.description || '',
      defaultBranch: repo.default_branch || 'main',
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      openIssuesCount: repo.open_issues_count || 0,
      pushedAt: repo.pushed_at || null,
      url: repo.html_url || `https://github.com/${full}`,
      private: !!repo.private,
      archived: !!repo.archived,
      language: repo.language || null
    },
    metrics: {
      openPrs: openPrs.length,
      stalePrs: stalePrs.length,
      openIssues: pureIssues.length,
      staleIssues: staleIssues.length,
      unlabeledIssues: unlabeledIssues.length,
      noAssigneeIssues: noAssigneeIssues.length,
      failingRuns: failingRuns.length
    },
    stalePrs: stalePrs.sort((a, b) => b.idleDays - a.idleDays),
    staleIssues: staleIssues.sort((a, b) => b.idleDays - a.idleDays),
    unlabeledIssues,
    noAssigneeIssues,
    failingRuns: failingRuns.slice(0, 10),
    recentRuns,
    openPrs
  };
}

async function main() {
  console.log(`[export-site-data] owner=${OWNER} maxRepos=${MAX_REPOS} token=${TOKEN ? 'yes' : 'no'}`);
  const repos = await listPublicRepos(OWNER);
  console.log(`[export-site-data] public repos found: ${repos.length}`);
  const reports = [];
  for (const repo of repos) {
    const full = `${repo.owner.login}/${repo.name}`;
    try {
      console.log(` - ${full}`);
      reports.push(await buildReport(repo));
    } catch (err) {
      console.warn(`   ! failed ${full}: ${err.message}`);
      reports.push({
        repo: full,
        generatedAt: new Date().toISOString(),
        score: 0,
        error: err.message,
        info: {
          description: repo.description || '',
          defaultBranch: repo.default_branch || 'main',
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          openIssuesCount: repo.open_issues_count || 0,
          pushedAt: repo.pushed_at || null,
          url: repo.html_url || `https://github.com/${full}`,
          private: !!repo.private,
          archived: !!repo.archived,
          language: repo.language || null
        },
        metrics: { openPrs: 0, stalePrs: 0, openIssues: 0, staleIssues: 0, unlabeledIssues: 0, noAssigneeIssues: 0, failingRuns: 0 },
        stalePrs: [], staleIssues: [], unlabeledIssues: [], noAssigneeIssues: [], failingRuns: [], recentRuns: [], openPrs: []
      });
    }
  }

  const payload = {
    exportedAt: new Date().toISOString(),
    source: 'github-public-repos',
    owner: OWNER,
    stalePrDays: STALE_PR_DAYS,
    staleIssueDays: STALE_ISSUE_DAYS,
    reports
  };

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`[export-site-data] wrote ${path.relative(ROOT, OUT)} (${reports.length} repos)`);
}

main().catch((err) => {
  console.error('[export-site-data] fatal:', err);
  process.exit(1);
});
