import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { issueTitle, issueLabels, issueBody, planCreates, missingMilestones } from './seed-issues.mjs';

const objectives = JSON.parse(readFileSync(new URL('../tracking/objectives.json', import.meta.url), 'utf8'));

test('issueTitle formats id and text', () =>
  assert.equal(issueTitle({ id: 'D1.5', text: 'Explain the GitHub Flow for collaboration' }),
               '[D1.5] Explain the GitHub Flow for collaboration'));

test('issueLabels omits domain for specials', () => {
  assert.deepEqual(issueLabels({ domain: 3, mode: 'hands-on' }), ['domain-3', 'hands-on']);
  assert.deepEqual(issueLabels({ domain: null, mode: 'practice' }), ['practice']);
});

test('issueBody falls back for theory-only', () =>
  assert.match(issueBody({ domain: 1, week: 'W1', labs: [] }), /- \[ \] Read the docs and write theory notes/));

test('issueBody lists labs and done criteria', () => {
  const body = issueBody({ domain: null, week: 'W6', labs: ['Do the practice questions'] });
  assert.match(body, /^Domain: – · Week: W6$/m);
  assert.match(body, /### Lab\n- \[ \] Do the practice questions/);
  assert.match(body, /### Done when\n- \[ \] Notes added to study vault/);
});

test('planCreates skips existing titles', () => {
  const objs = [{ id: 'D1.1', text: 'a' }, { id: 'D1.2', text: 'b' }];
  assert.deepEqual(planCreates(objs, ['[D1.1] a']).map(o => o.id), ['D1.2']);
  assert.deepEqual(planCreates(objs, ['[D1.1] a', '[D1.2] b']), []);
});

test('missingMilestones lists absent weeks', () =>
  assert.deepEqual(missingMilestones([{ week: 'W2' }, { week: 'W1' }, { week: 'W2' }], ['W1']), ['W2']));

test('objectives.json is complete', () => {
  assert.equal(objectives.length, 38);
  const ids = objectives.map(o => o.id);
  assert.equal(new Set(ids).size, 38);
  const perDomain = [1, 2, 3, 4, 5, 6, 7].map(d => objectives.filter(o => o.domain === d).length);
  assert.deepEqual(perDomain, [7, 5, 4, 5, 4, 5, 6]);
  for (const o of objectives) {
    assert.match(o.week, /^W[1-6]$/, o.id);
    assert.ok(['hands-on', 'theory-only', 'practice'].includes(o.mode), o.id);
    if (o.mode === 'hands-on') assert.ok(o.labs.length >= 1, `${o.id} needs labs`);
  }
});
