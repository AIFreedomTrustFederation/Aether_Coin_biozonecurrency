# V69.1 — Circleunchain-native replacement program
Status: proposed engineering direction; first nonmonetary reference package implemented. Not a monetary amendment, security audit or production activation.

## Source authority
- Federation doctrine: https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/2aa23b1798a99cb509ab479182fdefca0da42a86/docs/aetherion-circleunchain-biozoe-source-summary.md
- Authenticated-circle design: https://github.com/AIFreedomTrustFederation/biozone-harmony-boost/blob/7617f570df45d68b02c5ed54a255435b891cc977/docs/circleunchain/standard-v0.1.md
- Current monetary constitution and protocol reference remain authoritative. Older conceptual collateral or weighted validation examples cannot override current equal standing, typed issuance, integer accounting and equal authorized validator voting.

## Native system
Circleunchain is a relationship-oriented collection of purpose-scoped circles, each with explicit authority, causal revisions and stewardship acts. Economic circles are one application, not a prerequisite for knowledge, compute, evidence or governance circles. The first private package @aift/circle-core implements a bounded owner-signed public-evidence reference using Node's standard Ed25519 and SHA-256, not a new cryptographic primitive. It has no third-party npm runtime dependencies, chain SDK, mining, wallet, bridge, RPC, monetary or consensus authority. Do not interpret the owner key as personhood or membership. Do not include personal/private evidence hashes. This profile is narrower than v0.1's proposed grants/expiry/revocation model.

## Migration inventory (initial tree inspection at main b4f7b31)
| Legacy area | Replacement / disposition |
| --- | --- |
| client/src/core/blockchain and client/src/components/blockchain | Native circle client and read-only projection; remove mining and simulated balance claims from active UX only after route/consumer validation |
| client/src/config/blockchain-config.ts and quantum-security blockchainConnector | Explicit native circle authority/endpoint configuration; legacy chains never required for native operation |
| api-gateway/src/blockchain-gateway.ts and api-gateway/src/index.ts | Governed circle query/command transport; preserve #53 fail-closed security containment independently; do not re-enable simulated authorization |
| quantum-validator/src/blockchain, quantum-validator/src/crypto and tracked dist | Retire unverified consensus/cryptography and generated artifacts after provenance and consumer audit; use standard vetted crypto adapter and independently reviewed real consensus |
| scripts/bridges/ethereum-bridge.ts, scripts/deploy-to-web3.js and Filecoin/bridge deployment scripts | Optional, disabled, separately reviewed adapters; no native runtime dependence or automatic fund movement |
| protocol/reference and protocol/genesis.seed.json | Preserve existing deterministic monetary reference, tests and disabled issuance/conversion defaults; no duplicate policy engine |
| public docs and archived attached_assets | Distinguish historical provenance from supported capabilities; do not erase history or publish unsupported monetary/security claims |

This is an initial path inventory, not an exhaustive dependency or live production audit. Identify consumers, dynamic imports, deployment manifests and storage formats before replacing or removing them.

## Sequenced engineering gates
1. Package source, tests and reproducible offline tarball; verify signatures, duplicate and conflicting events, strict schema and no monetary input. Current reference state is memory-only, with fixed owner trust and a bounded event count.
2. Introduce independently reviewed schema/codec and grants, key lifecycle, policy version, consent and revocation, privacy and conditional durable storage. No private content in public receipts; do not mistake signed assertions for verified truth.
3. Build authenticated synchronization, snapshots and recovery; exercise independent processes and devices, lost messages, partition, restart, corrupt state and equivocation. Cross-circle links do not transfer permission or value. A single-owner reference does not solve distributed finality.
4. Define real multi-operator validation with explicit threat model, deterministic finality, quorum intersection, membership transitions and liveness under stated assumptions. The current CometBFT-compatible target remains the existing reference until architectural decision review; evaluate alternatives without silent constitutional changes.
5. Implement native packages and first-party distribution: signed release provenance, checksums, SBOM, license review, offline install, scoped credentials, reproducible archives and mirrors. Name availability and registry ownership unverified; package remains private. No public publication from CI.
6. Use synthetic monetary reference on nonfinancial devnet only, preserving no premine, equal entitlements, all five issuance classes, budget/replay safeguards, supply invariant, nonmoney Pulse and disabled canonical conversion. No custody or real monetary launch absent independent security/economic/governance/legal/operator acceptance.
7. Migrate UI, adapters and deployed services one measured boundary at a time, then retire old active entrypoints after exact-head CI, consumer tests, deployment evidence, approved rollback and operator acceptance. Historical Git history remains intact.

All monetary, production, legal and custody gates remain. No EVM or external cryptocurrency network is required by the new reference package. Do not claim zero system dependencies: Node/OpenSSL, the OS and future vetted transport/storage remain real dependencies.
