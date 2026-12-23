import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const run = (...args) => spawnSync(process.execPath, ['lint.mjs', ...args], { encoding: 'utf8' });

test('bounded fixture passes', () => {
  const result = run('fixtures/bounded.json');
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout), { verdict: 'PASS', findings: [] });
});
test('unbounded fixture fails with five findings', () => {
  const result = run('fixtures/unbounded.json');
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  assert.equal(report.verdict, 'FAIL');
  assert.deepEqual(report.findings.map(finding => finding.split(':')[0]),
    ['CHAIN_SCOPE', 'TTL', 'SPEND_CAP', 'CALL_SCOPE', 'REVOCATION']);
});
test('repeat runs are deterministic', () => {
  assert.equal(run('fixtures/unbounded.json').stdout, run('fixtures/unbounded.json').stdout);
});
test('missing input fails with a distinct exit code', () => {
  assert.equal(run().status, 2);
  assert.equal(run('fixtures/missing.json').status, 2);
});
