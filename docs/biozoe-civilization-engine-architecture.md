# V∞ — Biozoe Civilization Engine: executable architecture and acceptance program

Status: proposed architecture, 2026-12-11. V∞ is an aspiration, not a release number. Documentation only. No production issuance, registry publication, custody, monetary amendment or new runtime capability is claimed. Read [V70 implementation](v70-biozoegraphic-natives-implementation.md), [Monetary Constitution](../MONETARY-CONSTITUTION.md), [reference protocol](../protocol/README.md), [living treasury](recursive-living-treasury.md), and [V∞ doctrine](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/d9ab45734ebfe0b59c0bdae4cdc15f95d7049676/docs/biozoe-civilization-engine.md).

The eight-phase experience mapping follows the pinned V70 doctrine, including Orangeshift (creation) and Yellowshift (communications) without additional currencies. Mysterion Cortex remains Blueshift; integrated runtime experiences remain Purpleshift. Symbolic phase assignments confer no authority.

## 1. Existing foundation and first delivery

Inspect [native foundation PR #56](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/pull/56), observed open/draft at head 0f137f9190405344a3da24801debbb5b1d82427a when writing. Its reference profile already includes owner-signed evidence, local persistence and scoped proposal authority. It is not multi-operator finality or monetary authority. The existing deterministic ATC reference implements identity registration, universal claims, budgets, transfer, circulation rewards, demurrage and supply invariants. Reuse it as an oracle; do not duplicate or retire before parity. Claim work in the existing Federation ledger, recheck current head and checks before changes, and keep all production flags off.

After #56 independent acceptance and protected integration, the first implementation increment should be a versioned native instruction dispatcher over nonmonetary operations, persistent consent/revocation and exact-event authorization. Reuse @aift/circle-core and its tests; add restart, stale policy, duplicate, forged, revoked and cross-circle authorization negative cases. No financial writes in this increment.

## Sovereign Integrity Engine (V76.2)

The [Biozoegraphic Integrity contract](sovereign-integrity-engine.md) defines Federation-facing security vocabulary, portable Sovereign Integrity Providers, key-purpose separation, established security foundations and cross-runtime acceptance gates. The proposed engine supplies verifiable primitives to Biozoegraphics and CircleUnchain; it does not grant identity, consent, monetary or governance authority. Preserve existing native kernel compatibility and exact underlying standard identifiers in engineering and audit inventories. No new implementation or release is asserted.

## 2. BiozoeScript and BiozoeVM

Design a small declarative language rather than a Turing-complete financial scripting platform at first. Proposed syntax (illustrative, not executable today):

```text
covenant Redshift {
    purpose: Remembrance
    spectrum: Redshift
    terminalSupplyCap: none
    privilegedGenesis: forbidden

    generation Universal {
        eligibility: SovereignGenesis
        standing: Equal
        policy: RatifiedUniversalPolicy
    }

    generation Remembrance {
        require Witness
        require Consent
        require Evidence
        require GovernedBudget
        require UniqueClaim
    }

    circulation {
        preserve Sovereignty
        preserve SupplyIntegrity
        preserve FreedomOfExit
    }

    restoration {
        preserve Memory
        guarantee Review
        permit AuthorizedCorrection
    }
}
```

Proposed compiler stages: bounded UTF-8 parser -> typed AST -> static capability and invariant checking -> canonical deterministic intermediate representation -> reference interpreter -> receipts. Unknown instructions/critical fields, unsafe precision, policy version mismatch and unauthorized capabilities fail closed. No ambient filesystem, network, random, AI inference or wall clock in consensus execution. Time and external data arrive as authenticated explicit inputs. Bound input lengths, nesting, instruction steps and memory; keep Pulse finite and nonmonetary. No arbitrary eval or unbounded loops. Compile and execute identical vectors across Node, browser/Workers and a second independent runtime. Prove rejected programs do not mutate state. Keep source, IR, policy and runtime version digests in receipts.

Implement the twelve native instructions as typed, versioned commands, not twelve unreviewed security algorithms. Reviewed crypto, storage and transport remain underlying replaceable providers.

## 3. Relational graph and Living Currency Factory

CircleDB models purpose-scoped identities, membership, causal edges, consent, policy revision, evidence references and lifecycle: Proposed -> Witnessed -> Harmonized -> Remembered -> Circulating -> Restored (correction is an authorized compensating event, not universal deletion). No graph edge implies permission. Use bounded causal references, authorized snapshots, durable conditional writes and scoped projections. Independent nonconflicting circles may progress separately; shared economic conflicts require authoritative settlement. Private content remains in authorized stores, with revocation and lawful deletion; public receipts use minimized non-sensitive references.

Currency Factory draft manifest: namespace, name, symbol, spectrum, purpose, integer denomination, covenant and issuance/settlement/retirement policy digests, zero privileged genesis allocation, no terminal cap, activation state RESEARCH/DEVNET/AUTHORIZED and governance approval references. Validate namespace uniqueness, separate balances/budgets/receipts, forbid implicit conversion and prove cross-currency isolation. A research manifest cannot create money. New coins must be separately ratified.

RSC Redshift / Proof of Remembrance: submit minimally disclosed evidence, permission and rights; independently witness provenance, duplication and program eligibility; allow appeal; reserve a finite program budget and commit atomically only after explicit authorization. No ancestry prerequisite, moral score, fabricated historical debt or automatic mint from archive storage. Differentiate FractalCoin storage service from Redshift historical contribution and prevent double reward. Emergence Coin (Blueshift) and spectrum assignments are research proposals, not activated policies; preserve ATC, Biozoe Coin, FractalCoin, ICON and SING identities.

Universal Generation grants each eligible unique person equal rights in each eligible epoch, accrued offline with historical demurrage where applicable; unique claim identifiers and atomic shared settlement prevent repeat claims. Budgeted contribution, regenerative, stewardship and circulation classes preserve existing policy. Collateral advance capacity = independently verified collateral value times an approved ratio, not generic mint authority. Supply equals cumulative authorized issuance minus cumulative retirement; ordinary transfers conserve supply. No wealth-weighted governance or validator votes, no automatic exchange activation.

## V77 — Universal Sovereign Generation

The [V77 Currency Factory specification](v77-universal-sovereign-generation.md) defines lawful independent currency creation and Biozoegraphic Co-Generation: separately authorized generation requests in a single voluntary session, without automatic conversion, matching issuance or shared monetary authority. Each currency's covenant determines its permitted effects; earned Federation entitlements cannot be multiplied by additional circles or sessions. Initial delivery is a nonmonetary planning profile with synthetic acceptance before any separately authorized activation.

## 4. Living Treasury / CircleCommons

Use separate schemas for available goods/services, inventory, legal ownership, contractual commitments, reserves, currency accounts, Pulse and historical contribution evidence. Publish only authorized availability projections. A resource offer identifies unit, quantity, time window, provider, terms, consent, capacity evidence and expiry. Reservations atomically decrement available capacity; fulfill/cancel/expire with receipts and compensate failures. Do not treat a historical contribution as reserve collateral. Test oversubscription, duplicated commitments, insolvency, partial fulfillment, offline state and cancellation. Pilot public nonfinancial service discovery first. Monetary commitments, housing/health or other regulated services require their own operator and applicable review.

## 5. Sovereign technology research and package boundaries

| Program | Concrete first artifact | Acceptance / non-goal |
| --- | --- | --- |
| BiozoeScript / BiozoeVM | Grammar, AST, deterministic reference interpreter and vectors | No arbitrary execution; no production monetary effects |
| CircleDB | Versioned causal graph and storage interface | Durable revisions, consent isolation, corruption/replay detection |
| CircleFS | Scoped content manifest, access control and recovery fixture | Verify fragments; no public private data or unlawful restoration |
| CircleNet | Authenticated peer discovery and synchronization | Independent nodes, partitions, loss/retry, anti-abuse and revocation |
| CircleDNS | Signed scoped service descriptors and resolution interface | Expiry, rotation, namespace conflict handling; reuse standard DNS where appropriate |
| CircleCompute | Resource offer/lease and Pulse accounting | Finite capacity, quotas, cancellation, auditable work; not monetary creation |
| BiozoePKG / AIFT-Forge | Reproducible package index and signed archives | Offline install, SBOM, license, provenance, registry-independent mirrors |
| CircleWorld / MoBox | Authorized world projection adapter | Reuse existing World Protocol; no authority from visuals |
| CircleOS / AIFT-OS | Native orchestration adapter and service lifecycle | No duplicate OS/runtime; restart and least privilege |
| CircleLab | Reproducible test and simulation harness | Published assumptions, seeds, independent reproduction, limitations |
| CircleCommons | Nonfinancial resource offer/fulfillment prototype | No fictitious reserves or unauthorized commitments |

Proposed first-party packages (names subject to availability/licensing): @aift/circle-core (existing reference), @aift/biozoegraphics, @aift/circle-memory, @aift/circle-consent, @aift/circle-genesis, @aift/circle-harmonics, @aift/biozoenomics, @aift/currency-factory, @aift/redshift, @aift/ancestral-capital, @aift/circle-treasury, @aift/circle-node, @aift/circle-network, @aift/circle-sdk. Prefer coherent workspace boundaries and exports over needless packages. Keep signed releases available through GitHub and independent mirrors. No chain SDK or currency network required for native operation; do not claim zero OS or vetted security dependencies.

## 6. Fractal participation and independent validation

Define participant profiles: sovereign vessel/light client (phone), local circle host (household or organization), independent validating operator (authorized service), archival/recovery node and scoped gateway. Participation does not imply full validator capability or elevated human standing. Use authenticated membership, deterministic policy, reviewed BFT finality (or formally evaluated alternative), independently operated equal-vote validators, quorum intersection, authenticated reconfiguration, replay-safe atomic settlement and fail-closed partitions. Local graph events may remain pending. Do not infer consensus from two processes replaying the same history. Test split brain, equivocation, conflicting issuance and transfers, stale keys, membership change, corrupted state and independent restore.

## 7. Proof of Resurrection

Define typed recovery requests for authorized archive fragments, software provenance, infrastructure checkpoints, identity rotation and evidenced community restoration. Require trusted checkpoint/reference, verified provenance, current revocation/consent state and independent recovery receipt. Preserve correction history; do not reintroduce erased private content, expired grants, revoked keys or consumed budgets. Inject missing/corrupt fragments, stale snapshots, compromised keys and rollback attempts. Demonstrate actual restore and compare expected state digests. Distinguish recovery evidence from proof of monetary eligibility or biological resurrection.

## 8. Generational acceptance and ownership

| Generation | Engineering delivery | Evidence gate |
| --- | --- | --- |
| Genesis | Complete #56 native kernel and persistent authority | Exact-head CI, offline package consumption, restart and revocation tests |
| Awakening | Native dispatcher, BiozoeScript and bounded interpreter | Deterministic conformance, unauthorized command denial and resource limits |
| Emergence | Genesis bindings, CircleDB/Net and independent validation | Privacy, identity uniqueness, multi-operator fault and partition tests |
| Circulation | ATC reference adapter and Currency Factory | Differential and property tests; synthetic devnet only |
| Regeneration | RSC evidence, Proof of Resurrection and Living Treasury | Evidence rights/replay, restore, capacity and solvency tests |
| Integration | AIFT-OS, Runtime, VPS, Biozoe, Mysterion, BookSmith, MoBox, Governance | Scoped adapters, actual browser/device acceptance, no implicit authorization |
| Independence | Forge packages, storage, discovery and compute | Reproducible offline restore/install, provider-loss and rollback exercises |
| Civilization | Voluntary interoperable economic circles | Economic simulations, independent security/economic and applicable legal review, ratification and explicit launch gates |

Owner boundaries: AI Freedom Trust doctrine, Genesis identity, AetherCoin monetary authority, Governance covenants/remedies, OS orchestration, Runtime/VPS execution, Forge artifacts, Biozoe participation, Mysterion authorized projections, BookSmith authorship and MoBox worlds. No application silently inherits another's authority. Legacy chain entrypoints may be removed only after consumer inventory, validated native replacement, migration evidence and rollback plan; retain historical provenance.

Record exact source/base/head/tree/artifact digests, actual commands, results and limitations in the Federation ledger; no simulated execution counted as live. Keep independent review separate from implementer claims. No production issuance, exchange, custody or registry publication without the separately authorized gates.
