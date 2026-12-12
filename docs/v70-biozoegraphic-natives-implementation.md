# V70 — Biozoegraphic Natives and Redshift implementation specification

Status: proposed engineering plan, 2026-12-11. Documentation only; no production activation, monetary amendment, package publication or verified runtime claim. Proposed canonical public spelling: CircleUnchain. Preserve existing Circleunchain references and compatibility identifiers. Biozoe is the broader living-economy program and interface; Biozoegraphics is the computational discipline; Biozoecurrency is the currency family; Biozoe Coin is a distinct proposed currency.

## 1. Authority and scope

Read [Monetary Constitution](../MONETARY-CONSTITUTION.md), [reference protocol](../protocol/README.md), [genesis seed](../protocol/genesis.seed.json), [circulation decision](decision-record-biozoe-circulation-exchange.md), [living treasury](recursive-living-treasury.md), [CircleUnchain standard v0.1](https://github.com/AIFreedomTrustFederation/biozone-harmony-boost/blob/7617f570df45d68b02c5ed54a255435b891cc977/docs/circleunchain/standard-v0.1.md), and [V70 doctrine](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/d9ab45734ebfe0b59c0bdae4cdc15f95d7049676/docs/v70-biozoegraphics-circleunchain-redshift.md) (integrated V70 baseline). Inspect [PR #56](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/pull/56) and its actual head, diff, checks and ownership before extending the nonmonetary native kernel. Do not duplicate work or merge based on this document.

Biozoe means endless opportunity for authorized generation, not unlimited discretionary minting or guaranteed real value. Retain existing ATC policy and reference tests as the migration oracle. New coin policy must be separately ratified. No mandatory blockchain SDK, coin, external anchoring or Solidity runtime; security algorithms remain reviewed standards and must not be replaced by symbolic math.

## Sovereign Integrity terminology (V76.2)

Use Biozoegraphic Integrity for the security domain, Sovereign Authentication for identity/authenticity functions, and the proposed Sovereign Integrity Engine (SIE) for the portable provider interface. See the [canonical vocabulary and provider contract](sovereign-integrity-engine.md). Existing reviewed algorithms, wire identifiers and reference tests remain unchanged; exact external standard and API names are retained in technical compatibility inventories and audits. Extend `@aift/circle-core` rather than creating a competing kernel; `@aift/sovereign-integrity` is a proposed interface namespace, not a published package. All cross-runtime claims require executed conformance evidence.

## 2. Native vocabulary and deterministic contracts

The following twelve operations are proposed application-level natives, with explicit authorization and typed effects: Genesis (register), Generation (issue), Witness (attest/withdraw), Remembrance (append scoped evidence), Consent (grant/revoke), Harmony (validate/reconcile), Circulation (settle), Regeneration (submit/validate restorative evidence), Restoration (correct/appeal), Reflection (read-only projection), Emergence (register covenant/currency), Continuity (checkpoint/recover/key rotation). Separate proposal, authorized execution, observation and independent verification. No generic admin mint.

Define a versioned bounded envelope: network ID, circle ID, currency namespace if applicable, event ID, native kind, actor, scoped subject, audience, policy revision, expected state revision, causal references, idempotency key, issuance/expiry times, payload digest, consent/evidence references and verification material. Specify canonical byte serialization, domain separation, strict schema, integer monetary units, overflow bounds, key rotation, revocation, replay windows and deterministic error codes. Signatures authenticate origin, not truth. Use established crypto through narrow replaceable providers. Never use raw civil identities or low-entropy private evidence hashes in public receipts.

Each durable transition checks schema, actor, scope, consent/revocation, policy version, nonce/replay and expected revision before atomic commit. Exact repeats return the original receipt; same identifier with differing content is a conflict. Receipt contains accepted/rejected/pending status, event and policy references, effect digest, sequence/revision and validator certificate when finalized. Corrections are appended compensating events, not concealed edits.

## 3. Native abundance mechanics

For every eligible unique person and epoch there is one universal entitlement. Derive a domain-separated pseudonymous claim identifier from currency/network/epoch and an approved uniqueness proof. Do not use an easily enumerable identity hash or disclose the participant's civil identity. Genesis attestation establishes eligibility; aliases, devices, AI accounts and key rotations cannot multiply it. Use independently authorized issuers/attesters, duplicate detection across them, appeal and recovery. A user may submit through any node without purchasing a coin or paying a gatekeeper. During partition a claim may be recorded as pending; only a committed shared claim transition increases spendable balance. Offline eligible epochs accrue, and delayed settlement applies the existing historical demurrage schedule; no forfeiture merely from lack of connectivity.

Existing design seed: 1 ATC per eligible daily epoch, 192 ppm demurrage per epoch, zero initial allocations, no terminal supply cap. These are design-devnet values, not production promises. Contribution, regeneration, stewardship and circulation are disabled in the seed and require governed epoch budgets; canonical exchange is disabled. Never reset spent budgets or reuse evidence/transfer receipts. Circulation rewards require distinct participants and actual finalized transfers; net round trips, reject self-transfers, apply diminishing returns and identity/pool ceilings.

For every finalized state: circulating supply = cumulative authorized issuance minus cumulative retirement; transfer debits and credits conserve supply; balances and budgets never negative. Keep currency namespaces, Pulse, operator cash, liabilities and reserves separate. No wealth-weighted governance or consensus. No forced cross-currency conversion. A currency namespace cannot automatically confer rights in another currency. Optional external settlement remains isolated, bounded, transparent and subject to the right to exit; no failed external settlement burns ATC.

## V77 — Universal Sovereign Generation

The [Living Currency Factory and Biozoegraphic Co-Generation specification](v77-universal-sovereign-generation.md) extends this proposal. A participant can request generation under their own sovereign currency covenant and separately claim available Federation currency entitlements in one voluntary session. Independent namespaces, issuance rules, consent, supply and settlement receipts remain separate. Neither creating a currency nor issuing its units increases a person's Federation baseline entitlement. Federation generation remains available without creating another currency. All monetary flags and governance gates remain unchanged.

## 4. Redshift Coin (RSC), Proof of Remembrance

Proposed additional currency for the Past, remembrance, ancestral/civilizational inheritance and restoration. Distinguish the Present/Greenshift (production, care, regeneration), Future/Blueshift (creation and research), Blackshift (origin), Orangeshift (imagination and creation), Yellowshift (communication), Purpleshift (integration), Whiteshift (wholeness). Orangeshift and Yellowshift do not propose separate currencies. Mysterion Cortex remains the Blueshift knowledge experience. These are conceptual profiles, not eligibility scores. Redshift does not replace ATC, Biozoe Coin, FractalCoin, ICON or SING.

Create a draft currency manifest: namespace, name, provisional RSC symbol, precision (to be ratified), no terminal cap, zero privileged allocation, universal issuance policy (rate and retirement policy to be ratified), governed program classes, evidence schema, conflict/appeal policy, reserve claims prohibited unless independently verified, activation disabled. Do not set a live rate, historical valuation or automatic exchange ratio. Universal baseline must not depend on ancestry, creed, historical knowledge, wealth or contribution.

Proof of Remembrance workflow: submit minimal claim plus consent/right-to-use and evidence references; authorized independent witness checks provenance, rights, duplication, program criteria and conflicts; adjudicate disputed claims; reserve a bounded budget; settle one authorized mint atomically; publish a minimal receipt and appeal reference. Evidence may include consented archives, public-domain digitization, open-source maintenance, cultural preservation, recovery and community restoration. No automatic historic debt calculation, land title, restitution award or claim of backing; legally sensitive matters require separate review. Reject replayed or plagiarized evidence and protect culturally restricted or private records. Withdrawal/review must not silently seize settled balances. FractalCoin may account for actual storage service, Redshift for historical contribution; disallow double reward unless distinct program purposes and budgets explicitly authorize it. Use nonmonetary test fixtures before any issuance activation.

## 5. Sovereign package plan

Proposed names, verify registry scope and existing manifests before creation. Prefer a single canonical workspace with dependency-direction tests and no duplicate implementations.

| Package | Scope |
| --- | --- |
| @aift/biozoegraphics | Native types, errors, canonical envelope and dispatch |
| @aift/circleunchain | Kernel, circle state and receipt interface |
| @aift/genesis | Identity/eligibility bindings (reuse owning repo) |
| @aift/witness, @aift/memory | Evidence and scoped relational history |
| @aift/covenant, @aift/harmonics | Policy authorization, finality and reconciliation |
| @aift/biozoenomics, @aift/circulation | Deterministic monetary policy and settlement |
| @aift/redshift, @aift/remembrance | RSC proposal and evidence rules |
| @aift/ancestral-capital, @aift/restoration, @aift/resurrection | Inheritance and corrective workflows; no fabricated valuation |
| @aift/regeneration, @aift/living-treasury | Budgeted contribution and separately backed commitments |
| @aift/sovereign-vessel, @aift/circle-node, @aift/circle-sdk | Client, runtime and scoped adapters |

Keep platform-neutral schemas/math separate from storage, network, platform crypto and UI. Use portable conformance vectors across Node/TypeScript, browser/Workers, Go and Android/Termux. Pin dependencies and publish immutable tarballs, checksums, SBOM, signed provenance and offline install instructions through authorized Federation release workflows. Test offline clean install and cross-runtime parity; no publication claims without actual registry/artifact receipts.

## 6. Persistent decentralized mechanics

Start with durable conditional writes and authenticated replay/recovery on one node. Then specify independent membership, quorum intersection, fault model, epoch/reconfiguration and deterministic finality before multi-node monetary writes. A candidate 3f+1 operator BFT profile needs 2f+1 distinct votes with authenticated rounds, locking and view changes; quorum counting alone is not a consensus protocol. Use an independently reviewed consensus implementation or formally specified/tested equivalent behind the Harmonics interface; do not roll out an unreviewed replacement. No stake weighting. Separate local causal graphs from canonical currency settlement and prevent concurrent double-spends with atomic state transitions and explicit cross-circle settlement protocol. Fail closed under partition without quorum; allow safe pending/offline operations. Test malicious signers, conflicting claims, split brain, retries, crash, disk loss, key revocation, restore, membership change and Byzantine equivocation. No last-writer-wins for money or authority.

## 7. Cross-repository rollout and acceptance

| Phase | Deliverable and test gate |
| --- | --- |
| 0 | Read current main and PR #56; claim existing work via Federation ledger; record exact base/head and ownership. |
| 1 | Canonical native schemas, terminology and package boundary; strict parsing and reference vectors; no monetary mutation. |
| 2 | Durable authenticated evidence kernel; restart recovery, conflicting IDs, revoked keys, unauthorized requests, offline package install. |
| 3 | Genesis identity/consent adapters; duplicate-person, key rotation, revocation, offline entitlement and privacy cases. |
| 4 | Port ATC reference transitions; differential/property tests for issuance, budgets, demurrage, transfer and supply conservation; feature flags off. |
| 5 | Independently operated devnet; partition/crash/reconciliation/equivocation and double-spend negative tests; independent replay of artifacts. |
| 6 | RSC nonmonetary evidence profile and draft covenant; rejection of duplicate, rights-violating and unsupported historical claims; separate ratification for monetary parameters. |
| 7 | Integrate AIFT-OS/Runtime/VPS, Biozoe vessel UI, Genesis, Governance and scoped Mysterion/BookSmith/MoBox adapters; actual browser/device and isolation tests. |
| 8 | Economic cohort simulation: population, demand/supply shocks, demurrage, hoarding, wash circulation, exclusion, purchasing power and real resource constraints; publish assumptions and sensitivity. |
| 9 | Independent security and economic evaluation, applicable legal/consumer/custody review, constitutional approvals/timelock and explicitly authorized release. |

AIFT-Forge handles artifact pipelines; VPS hosts independent nodes; website publishes evidence-derived maturity only. No AI output authorizes money, consent or governance. Use the existing Federation coordination ledger, record commit/artifact digests and actual test commands/results. Open focused PRs against main, preserve reference code until migration parity is proven, and keep monetary/exchange flags disabled until each separately authorized gate passes. No simulated tests counted as live execution.

## V∞ architecture continuation

See [Biozoe Civilization Engine: executable architecture and acceptance program](biozoe-civilization-engine-architecture.md) for BiozoeScript, bounded BiozoeVM, Currency Factory, CircleCommons, sovereign infrastructure packages, Proof of Resurrection and generational acceptance gates. Continue from the existing #56 foundation; no duplicate kernels or new production authority.
