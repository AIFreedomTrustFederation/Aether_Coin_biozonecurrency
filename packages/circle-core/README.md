# Circleunchain core — reference profile 0.1

This private, dependency-free Node package exercises owner-signed public evidence commitments. No chain, currency SDK or external network is required. `eventBytes` encodes a fixed domain-separated tuple; `createCircle` verifies Ed25519 signatures against one locally pinned owner public key. `witness` and `withdraw` update bounded in-memory state. Duplicate signed events have no second effect; conflicting revisions fail closed. Only public, non-sensitive evidence commitments are permitted by the calling policy. A digest does not prove truth or consent to disclose.

This is not a durable ledger, distributed consensus engine, general identity system, production authorization, or monetary implementation. The owner key is externally configured; key rotation, grants, revocation, storage, cross-circle atomicity and independent operator agreement remain separate design gates. Two instances replaying the same events demonstrate deterministic convergence, not consensus during partitions. The package is private until name, licensing, provenance and independent release review are established.

Run `npm test` from this directory. Pack locally with `npm pack --ignore-scripts`; never publish automatically.
