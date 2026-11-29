// Creates one GitHub issue per entry in tracking/objectives.json and adds it to an org project.
// Idempotent: issues whose title already exists are skipped.
// Usage: node scripts/seed-issues.mjs --project <number> [--repo owner/name] [--dry-run]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const issueTitle = (o) => `[${o.id}] ${o.text}`;

export const issueLabels = (o) => (o.domain === null ? [o.mode] : [`domain-${o.domain}`, o.mode]);

export function issueBody(o) {
  const labs = o.labs.length ? o.labs : ['Read the docs and write theory notes'];
  return [
    `Domain: ${o.domain ?? '–'} · Week: ${o.week}`,
    '',
    '### Lab',
    ...labs.map((l) => `- [ ] ${l}`),
    '',
    '### Done when',
    '- [ ] Notes added to study vault',
  ].join('\n');
}

export const planCreates = (objectives, existingTitles) =>
  objectives.filter((o) => !existingTitles.includes(issueTitle(o)));

export const missingMilestones = (objectives, existingMilestoneTitles) =>
  [...new Set(objectives.map((o) => o.week))].filter((w) => !existingMilestoneTitles.includes(w)).sort();

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();

function parseArgs(argv) {
  const args = { repo: 'cobi001-lab/gh900-lab', project: null, dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--repo') args.repo = argv[++i];
    else if (argv[i] === '--project') args.project = argv[++i];
    else if (argv[i] === '--dry-run') args.dryRun = true;
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  if (!args.dryRun && !args.project) throw new Error('--project <number> is required (or use --dry-run)');
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const objectives = JSON.parse(readFileSync(new URL('../tracking/objectives.json', import.meta.url), 'utf8'));
  if (args.dryRun) {
    objectives.forEach((o) => console.log(issueTitle(o)));
    return;
  }
  const owner = args.repo.split('/')[0];
  const existing = JSON.parse(gh(['issue', 'list', '--repo', args.repo, '--state', 'all', '--limit', '200', '--json', 'title']))
    .map((i) => i.title);
  const milestones = JSON.parse(gh(['api', `repos/${args.repo}/milestones?state=all&per_page=100`])).map((m) => m.title);
  const missing = missingMilestones(objectives, milestones);
  if (missing.length) {
    console.error(`Missing milestones: ${missing.join(', ')}. Nothing created.`);
    process.exit(1);
  }
  const todo = planCreates(objectives, existing);
  for (const o of todo) {
    const url = gh(['issue', 'create', '--repo', args.repo, '--title', issueTitle(o), '--body', issueBody(o),
      ...issueLabels(o).flatMap((l) => ['--label', l]), '--milestone', o.week]);
    gh(['project', 'item-add', args.project, '--owner', owner, '--url', url]);
    console.log(`created ${url}`);
  }
  console.log(`${todo.length} created, ${objectives.length - todo.length} already present`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
