# Session key policy lint

A zero-dependency CI check for normalized session-key policies in wallets and agent-payment integrations. Requires Node.js 22 or newer.

```sh
npm test
node lint.mjs fixtures/bounded.json
node lint.mjs fixtures/unbounded.json
```

The lint checks for a positive chain ID, a Unix-second validity window of at most 24 hours, a cumulative single-token cap in raw units, explicit contract and selector pairs, and a declared revocation route. Exit 0 means the manifest passes these checks, 1 means policy violations, and 2 means invalid or unreadable input. Example addresses and selectors are synthetic.

This JSON format is a project-specific manifest. Adapt your wallet's permission object into it before running CI. The lint does not verify signatures, current expiry, contract semantics, spend-limit enforcement, or whether revocation actually works. Confirm enforcement through integration tests against your own wallet and delegation implementation.

Background · [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702) and [draft ERC-7715](https://eips.ethereum.org/EIPS/eip-7715).

For a fixed-scope integration, I can map one wallet's policies to a CI suite and add tests for expiry, spend caps and revocation. [Project site](https://klintworthbowthorpe.xyz) · hello@klintworthbowthorpe.cv
