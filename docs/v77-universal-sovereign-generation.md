# V77 — Universal Sovereign Generation and Living Currency Factory

Status: owner-directed architectural proposal, 2026-12-12. Documentation only. Not a monetary amendment, enabled issuance, live currency factory, custody service, package release or deployment authorization. Existing ATC constitution, reference implementation, design seed and disabled monetary flags remain unchanged.

## 1. Founding principle

Every eligible person should have equal access to generation under the respective Federation currency covenants. Individuals, families, communities, cooperatives, enterprises and independent circles should also be able to define their own lawful currency using open CircleUnchain infrastructure without buying a Federation currency, paying a token gatekeeper, or surrendering governance to the Federation. No compulsory conversion or mandatory Federation ownership.

A single voluntary session may request sovereign-currency creation/generation and claim the participant's independently available Federation entitlements. This is Biozoegraphic Co-Generation. A participant may also claim eligible Federation entitlements without creating a currency. No participant earns a superior baseline by founding more circles, opening wallets, using AI agents, making more transactions or generating more units. Each currency has separate accounting, policy and activation.

The absence of a terminal cap on authorized generation is a Federation design principle, not a guarantee of value, infinite balances, resources or returns. Independent circles can choose lawful finite or uncapped supply policies without implying Federation endorsement or backing.

## 2. Currency Factory and covenant lifecycle

A proposed manifest binds a unique network-scoped immutable currency ID, namespace, display name/symbol, owning circle, governance and authority policy, denomination/precision, issuance and retirement rules, accounting invariants, consent, evidence requirements, interoperability policy, activation status, policy revision, provenance and dispute/exit process. Display names and symbols are not unique identifiers. Reserve or redemption claims require independent verification; absent such evidence, assert no backing. Protect names and impersonation boundaries, do not publish private evidence.

Emergence proposes and registers an approved definition; Genesis initializes the approved instance; Generation executes only an authorized transition; Harmony validates shared settlement; Continuity recovers verified state. Registration alone creates no balance, custody, entitlement, exchange or production authority.

Lifecycle: draft -> validated research manifest -> separately authorized synthetic devnet -> separately authorized operational activation -> suspended/retired subject to explicit rules and rights preservation. An individual or circle may govern its own currency through its own explicit lawful covenant; Federation reviewers cannot silently inherit its keys or policy. Shared infrastructure safety requirements are distinct from control of the local currency. Federation currency policy remains under its existing ratification process, including Article XVII where applicable.

## 3. Co-Generation protocol contract

The session is a user-authorized batch of independently scoped requests, not a new issuance class, financial bridge or atomic cross-currency settlement guarantee. The initial profile is nonmonetary research: plan and validate synthetic manifests, preview eligible requests, and produce labeled no-write receipts. No real balances, eligibility assertion, keys or secrets in fixtures.

1. Authenticate the actor and verify applicable circle authority through Sovereign Integrity Providers and approved identity bindings.
2. Resolve the immutable currency IDs, exact policy revisions, permitted effects, purpose, audience and current authorization; present a clear preview and independent opt-in for each request.
3. Validate sovereign generation under that currency's covenant (or manifest registration separately). A sovereign issuer may exercise only its own defined authority.
4. Independently resolve each selected Federation currency's available entitlement or ratified budgeted issuance; use approved uniqueness and epoch rules, including accrued offline ATC entitlement and historical demurrage. Reject unratified currencies and disabled issuance paths.
5. Apply each authorized transition within its own authoritative settlement boundary, with revision checks, currency-bound idempotency, replay protection, and explicit pending/accepted/rejected outcomes. A successful sovereign issuance does not grant authorization to issue a Federation currency; Federation failure does not silently burn, reverse or seize sovereign value. Never advertise all-or-nothing cross-currency settlement absent an independently reviewed protocol.
6. Return a minimal session receipt referencing separate authoritative receipts; distinguish proposed, pending, finalized, rejected and unavailable. Retries reuse stable per-operation identifiers; a session ID is not monetary authority.

A Federation universal claim must be unique for its currency/network/eligible person/epoch, independent of wallet, session, issuer or local currency. Privacy-preserving uniqueness is required; do not publish raw identity or enumerable private hashes. Existing ATC reference rules are the oracle. No fixed multiplier, automatic percentage, matching mint, transaction-count reward, referral incentive or entitlement triggered solely by sovereign issuance is authorized. If a future governed program rewards genuine eligible contributions, it must use a separately ratified, bounded and replay-safe class, never a hidden sixth ATC class.

## 4. Supply, sovereignty and failure invariants

Each currency records its own authorized issuance, retirement, balances, liabilities and relevant budget state. Ordinary transfers conserve supply within the currency; no implicit conversion, shared balances or cross-namespace authority. No synthetic reserve, collateral, historical debt, price, yield or guaranteed redemption. Pulse remains nonmonetary resource accounting; quotas and abuse controls must not erase earned baseline rights. Local currencies cannot confer Federation validator or constitutional power.

Federation issuance must remain fail-closed during missing finality, stale policy, revoked authority, uncertain identity or unavailable eligibility proof. Safe local/offline activity can remain pending; no finalized shared monetary write without authoritative settlement. Preserve independent exit, due process, appeal, corrections and transparent bounded conversion rules where applicable.

## 5. Package and responsibility boundaries

Extend the existing native foundation PR #56; no duplicate kernel or separate monetary implementation. Proposed names are subject to ownership, license and acceptance:
- `@aift/currency-factory`: manifests, covenant lifecycle and namespace isolation.
- `@aift/co-generation`: session planning and receipt coordination; may initially be an export within the factory, not a separate package.
- `@aift/biozoenomics`: ratified monetary policy adapters and invariants.
- `@aift/sovereign-integrity`: portable authenticity/integrity provider interface, as specified in [V76.2](sovereign-integrity-engine.md).
- `@aift/circle-core` and proposed `@aift/circle-harmonics`: native state and independent finality.
- Sovereign Vessel/Biozoe: accessible participant UI, explicit consent and truthful capability states.

AetherCoin owns canonical Federation monetary policy and the initial factory contract; AIFT-Genesis owns identity bindings; Governance owns ratification and remedies; Runtime/VPS own execution/hosting; Forge owns verified distribution. Independent circles own their approved local covenants. No application or AI inherits human authority.

## 6. Sequenced acceptance

| Gate | Evidence required |
| --- | --- |
| A — Read-only planning | Versioned manifest schema, collision checks, distinct currency identifiers, deterministic vectors; all monetary writes rejected. |
| B — Synthetic isolated generation | Authorized local covenant transitions in disposable fixtures; cross-currency isolation, supply/budget conservation, invalid/overflow/negative amounts rejected. |
| C — Synthetic co-generation | One session, independently scoped requests; repeated sessions and multiple currencies cannot duplicate a Federation claim; partial outcomes and retry receipts explicit. |
| D — Authorization and privacy | Revoked keys, forged identity, stale policy, cross-circle confusion, hidden backing, impersonation and unauthorized currency creation rejected; offline entitlement preserved. |
| E — Distributed acceptance | Independent runtime vectors and multi-operator finality; partition, replay, concurrent claims, crash and rollback tests; no shared monetary writes before gate. |
| F — Separate activation | Independent technical, economic and applicable legal review; ratified covenants, operator acceptance and explicit activation. No automatic enablement. |

Preserve all existing ATC reference tests and disabled monetary/exchange flags. Production, package publication, real currency issuance, exchange and custody remain separately authorized. Record exact source, test commands, results and limitations on Federation ledger #82; no simulated execution claimed as live.

## V77.1 — Executed research manifest profile

The isolated [reference validator and synthetic vectors](research/currency-factory-v77-1.mjs) implement a bounded, canonical 18-field JSON tuple, research-only namespace, network-scoped currency identifier, explicit local collision check, precision and integer supply cap validation, six nonzero policy digest placeholders, fixed revision 1, RESEARCH activation and NONE backing. It returns a validation result only: no registry mutation, owner/eligibility verification, covenant execution, monetary effects, or external service.

Field order: profile, network, namespace, currency ID, display name, symbol, owning circle, decimal precision, terminal cap in integer base units (string or null), governance digest, issuance digest, retirement digest, consent digest, interoperability digest, remedy digest, policy revision, activation, backing. This deliberately restricted ASCII research profile is not the final portable production schema; supplied digest strings are not proof of valid policy. The caller's local registry snapshot is neither authoritative nor complete. Reserved-name checks are illustrative, not comprehensive impersonation protection. No global namespace reservation or identity binding is asserted.

Run from repository root with Node.js 22:

```sh
node --input-type=module -e 'import {runManifestVectors} from "./docs/research/currency-factory-v77-1.mjs"; const results=runManifestVectors(); console.log(JSON.stringify(results,null,2)); if(results.some(x=>!x.passed)) process.exit(1)'
```

Author-side execution: Node.js v22.16.0, 40/40 synthetic tests passed, 0 failures. An initial sparse registry input incorrectly passed; the corrected validator materializes the bounded input before checking it and adds a regression. Exact locally tested source matched the GitHub blob `712228c68add214d9f80534ee3511800357007df` (SHA-256 `e6acc1c6076e9c9355c5290edd86f720770c5de6a96e28a271a75b6803c929c0`) at commit `6901a7aec2ed20112818dbe373a3288254a2a0da`. Earlier 35/35 vectors passed in a separate JS execution environment, before the repair.

This is partial Gate A evidence. Independent review, actual browser/workerd/Go/device conformance, authoritative namespace reservation, consent and policy verification, full manifest semantics and integration with accepted #56 remain outstanding. Do not import this research file into any production application or expose it as an issuance endpoint.

## Sources

- [Integrated V70 engineering](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/blob/05360c400ecf908f62a59707bc4701a11a037506/docs/v70-biozoegraphic-natives-implementation.md)
- [Integrated V70 doctrine](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/d9ab45734ebfe0b59c0bdae4cdc15f95d7049676/docs/v70-biozoegraphics-circleunchain-redshift.md)
- [Monetary Constitution](../MONETARY-CONSTITUTION.md)
- [V∞ architecture](biozoe-civilization-engine-architecture.md)
- [Native foundation PR #56](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/pull/56)
