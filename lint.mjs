import { readFileSync } from 'node:fs';

const [path, ...extra] = process.argv.slice(2);
const address = /^0x(?!0{40}$)[a-f0-9]{40}$/i;
const selector = /^0x[a-f0-9]{8}$/i;
const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
const uint256 = value => typeof value === 'string' &&
  /^[1-9][0-9]{0,77}$/.test(value) && BigInt(value) < 2n ** 256n;
const matches = (pattern, value) => typeof value === 'string' && pattern.test(value);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

try {
  if (!path || extra.length) throw new Error('Usage: node lint.mjs <policy.json>');
  const policy = JSON.parse(readFileSync(path, 'utf8'));
  if (!object(policy)) throw new Error('Expected a JSON object');
  const findings = [];
  if (!positiveInteger(policy.chainId)) {
    findings.push('CHAIN_SCOPE: Set an explicit positive chain ID.');
  }
  if (!positiveInteger(policy.validAfter) || !positiveInteger(policy.validUntil) ||
      policy.validUntil <= policy.validAfter || policy.validUntil - policy.validAfter > 86400) {
    findings.push('TTL: Use an ordered Unix-second window of at most 24 hours.');
  }
  if (!object(policy.spend) || !matches(address, policy.spend.token) ||
      !uint256(policy.spend.maxTotalRaw)) {
    findings.push('SPEND_CAP: Specify one token and a positive cumulative cap in raw units.');
  }
  if (!Array.isArray(policy.calls) || !policy.calls.length || !policy.calls.every(call =>
    object(call) && matches(address, call.target) && Array.isArray(call.selectors) &&
    call.selectors.length > 0 && call.selectors.every(value => matches(selector, value)))) {
    findings.push('CALL_SCOPE: Enumerate concrete contract addresses and four-byte selectors.');
  }
  if (!object(policy.revocation) || !matches(address, policy.revocation.target) ||
      !matches(selector, policy.revocation.selector)) {
    findings.push('REVOCATION: Declare the revocation contract and method selector.');
  }
  console.log(JSON.stringify({ verdict: findings.length ? 'FAIL' : 'PASS', findings }, null, 2));
  process.exitCode = findings.length ? 1 : 0;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
