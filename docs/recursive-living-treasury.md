# AIFT-TREASURY-01 — Recursive Living Treasury and Solvency Engine

Version: 0.1 (V37)  
Date: 2026-12-08  
Status: owner-directed documentation proposal; not implemented, ratified monetary policy, audited reserves, or authorization to issue, redeem, custody, pay or deploy.  
Canonical technical owner: Aether_Coin_biozonecurrency. Federation doctrine: [ECONOMY.md](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/main/ECONOMY.md).

## 1. Purpose and source authority

Create a regenerative service economy in which settled resources sustain infrastructure, compensate contributors, restore communities, preserve reserves and fund future creation. The Tree of Life represents reserve roots, treasury trunk, governed branches, productive leaves, compensated fruit and reinvested seeds. Circulation may continue indefinitely; obligations must remain bounded by available resources.

Read alongside the [Monetary Constitution](../MONETARY-CONSTITUTION.md), [protocol reference](../protocol/README.md), [circulation policy](circulation-and-exchange.md), [launch gate](regulatory-launch-gate.md), [restorative civilization doctrine](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/main/docs/aetherion-restorative-civilization-economy.md), [source synthesis](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/main/docs/aetherion-circleunchain-biozoe-source-summary.md) and [SOP-ALOHA-001](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/main/SOP-ALOHA-001.md). Preserve all existing constitutional issuance classes, equal standing, no terminal ATC supply cap, no premine, fixed epoch circulation pools, independent governance/validator power, and disabled-by-default conversion and circulation. This proposal is an operator treasury overlay, not a constitutional amendment or change to ATC consensus.

## 2. Separate ledgers and ownership

| Ledger | Unit and authority |
| --- | --- |
| Real-world treasury | Per legal entity, currency and restricted fund: reconciled cash, assets, expenses, tax/refund provisions, contractual liabilities, commitments and reserve policy |
| AetherCoin protocol | Integer aatc; existing authorized issuance, transfers and retirements; no inferred fiat exchange rate or redemption guarantee |
| Pulse / service entitlements | Nontransferable metered computational allowance; separate from cash, monetary balances and governance |
| Circleunchain | Scoped consent, contribution evidence, decision and settlement receipts; not custody, mint or settlement authority |

Maintain double-entry operator accounting and independently reconcile processor, bank and general-ledger records. Never publish personal records or credentials. Entity boundaries, restricted grants, escrow, customer funds and legally segregated reserves remain respected. Do not treat historical assets, symbolic scores, unrealized gains, token holdings or commitments as available cash. Internal transfers are not new consolidated income. No monetary entitlement or governance right follows merely from membership or contribution evidence.

## 3. Solvency and commitment control

For each currency/entity/fund at a reconciled snapshot, define C as settled, legally available unrestricted cash (including eligible opening balances); O as unpaid essential operating obligations and prudently provisioned unavoidable service costs; L as other outstanding liabilities and reserved commitments, including earned compensation, tax, refunds and chargebacks; S as the required protected reserve not already excluded from C. Classifications must be mutually exclusive; do not subtract paid expenses again or count incoming cash twice.

    headroom = C - O - L - S
    new_commitment_budget = max(0, headroom)
    funding_shortfall = max(0, -headroom)

Also require a forward liquidity forecast covering due dates, expected refunds and service delivery. A cash balance is not proof of overall balance-sheet solvency. Deferred membership revenue and prepaid service obligations must be separately recognized under applicable accounting rules. Forecast income is never spendable authority. Do not net unrelated currencies at assumed exchange rates.

Reserve the maximum agreed compensation and unavoidable fees atomically BEFORE commissioning paid work; reject if insufficient funds or delegated budget. Reservation -> accepted work -> payable -> settlement releases or converts the same reserved amount, never creates a second claim. Record partial delivery, expiry, lawful cancellation, disputes and release of unused reserves. Outstanding earned compensation cannot be repriced or cancelled because revenue falls. If headroom is negative or evidence stale, freeze new discretionary commitments; escalate and protect lawful existing obligations, reconcile, then resume only by authorized decision.

Use exact integer minor units per fiat currency, deterministic rounding, versioned policy, compare-and-set revisions, idempotency keys and transactional locking. A payment retry must reconcile actual external settlement before retrying. Reversals are linked compensating entries, not deletion.

## 4. Recursive allocation and sacred geometry

Fibonacci weights may distribute a finite approved discretionary envelope, never create money or increase the envelope. Example weights 1,2,3,5,8,13 sum to 32; illustrative pools are mercy/restoration, education/accessibility, ecology, research, infrastructure expansion and new contributor opportunities. Amount_i = floor(B * weight_i / sum(weights)); assign remaining minor units deterministically by largest remainder with stable IDs, or retain them unallocated under policy. Zero budgets yield zero allocations. Ratios, priorities, caps and reserve thresholds remain proposals subject to documented human approval; restoration priorities and mandatory obligations are not overridden by a mathematical aesthetic.

Example: settled eligible resources 100,000 USD, essential provisions 40,000, existing obligations 25,000 and reserve requirement 15,000 leave 20,000 for new commitments. The illustrative weights yield 625, 1,250, 1,875, 3,125, 5,000 and 8,125 USD respectively. At 60,000 resources, the same provisions produce a 20,000 shortfall and zero new commitments. These are synthetic examples, not Federation financial figures.

Nested circles may allocate only their funded parent envelope; sibling commitments plus parent-retained funds must not exceed it. Child allocation is a transfer of authority, not new wealth; atomic cross-circle reservations prevent concurrent double spending. Reconcile and return unspent authority at defined epoch boundaries without restoring consumed budgets.

The source synthesis favors the Krystal Spiral's balanced expansion/contraction over unrestricted Fibonacci growth. Fibonacci/golden ratio are optional allocation experiments; Mandelbrot and other fractal patterns inspire stress-testing and nested structure; toroidal circulation and Flower of Life are symbolic relationship models. Do not use sacred-number generators, visual scores, religious alignment, floating-point fractal output or AI assertions as monetary authority or proof of economic stability. Reinvestment recurrence B_next = r * B + new_net_resources is a simulation only; 0 <= r <= 1, and absent new resources retained funds cannot increase. No promised perpetual yield or infinite monetary value.

## 5. Revenue and membership

Eligible inflows may include earned service memberships, publishing and licensing proceeds, API/compute services, lawful commerce, research contracts, sponsorships, grants and donations according to their restrictions. Membership is a purchase of genuine services, not an investment or recruitment reward. Separate service tiers, contribution roles, administrative authority and governance standing. Maintain explicit entitlements, fair-use metering, provider spending caps, refunds and cancellation; never charge or renew without authorization. Pricing and tier allowances require measured unit economics and governance approval. Security, access to owned work and lawful portability must not depend on premium status.

## 6. Contribution lifecycle and Circleunchain settlement

Funded opportunity -> scoped agreement and consent -> performance -> independent acceptance/evidence -> reserved payable -> authorized settlement -> reconciled receipt -> Return. Distinguish voluntary recognition from a paid contract before work begins. Support code, research, education, art, publishing, verified compute/storage and ecological stewardship with purpose-specific evidence, quality criteria, appeals and conflicts-of-interest controls. A proposal or receipt alone cannot authorize payment. Do not expose private evidence or imply personhood from aliases.

Start with fiat accounting and approved payment rails in a separately authorized pilot. Circleunchain records the relationship and receipt, not an assumed functioning payment network. Any future ATC compensation must be voluntary and lawful, with independently reviewed value, custody, settlement and disclosure rules; it must not substitute for cash wages or agreed obligations unlawfully. No automatic fiat-deposit-to-ATC mint, no new issuance class, no guaranteed convertibility or price. Use existing governed contribution/regenerative/stewardship budget APIs and fixed circulation pool only in authorized protocol contexts; preserve replay controls, per-identity caps, anti-Sybil/anti-wash work and independent governance. Canonical conversion remains disabled until the existing launch gate is satisfied.

## 7. Federation integration

| Owner | Boundary |
| --- | --- |
| AI-Freedom-Trust | Economic doctrine and covenant; no operational financial claims |
| Aether_Coin_biozonecurrency | Canonical treasury design and existing monetary reference; separate operator accounting adapter |
| Biozoe / Circleunchain | Participation, consent, evidence, scoped receipts and appeal interfaces; no competing wallet or ledger |
| AIFT-Genesis and governance | Approved identity, human decisions, delegation and revocation |
| AIFT-OS / Runtime / Forge | Capability broker, metering, verified workload and engineering evidence; no direct treasury mutation |
| Booksmith AI / Infinitarian Press | Author agreements, publication revenue and accepted creative deliverables; no assumed rights |
| Federation website | Membership UI, authorized entitlements and privacy-preserving transparency; no private finance data or unsupported reserve claims |
| VPS / Cloudflare | Authorized service operations and independent deployment evidence |

Reconcile existing billing and identity integrations before creating new services. Every capability declares owner, audience, schema, authorization, policy version, revocation and receipt behavior. AI may propose and simulate, never sign, withdraw or grant its own spending authority.

## 8. Verification and release plan

1. Inspect actual billing, liabilities, reserve policy, governance and existing adapters; publish only synthetic fixtures.
2. Implement pure integer budget/allocation functions, then test zero/negative headroom, rounding ties, large values, restriction boundaries, nested envelopes, concurrency, duplicate/replayed evidence, epoch expiry and conservation.
3. Build separate accounting adapter with double-entry reconciliation, stale/failing processor inputs, refunds, disputes, earned-payable protection, rollback/recovery and no double settlement. Test subscription churn, payment failures, high usage, reserve stress and collusion.
4. Verify broker authorization, privacy, consent/revocation, least privilege, independently reviewed human approvals, audit trail and fail-closed writes. No provider activation or actual money movement in simulation.
5. Independently verify exact candidate commit, accounting model and tests; complete qualified legal, labor, tax, financial, security, custody and governance review for actual jurisdictions before operational activation. Publish aggregate evidence only after authorization. No production issuance, conversion, reserve claim or settlement until relevant gates pass.

## 9. Decision record and return

ID: AIFT-TREASURY-01 / V37. Authority: owner requested documentation; future operational decisions require applicable human/trust governance and qualified review. Affected people: members, workers, authors, contributors and service operators. Alternatives: preserve current prototype only; add bounded treasury overlay (proposed); create competing monetary engine (rejected as duplication). Decision rule: documented consent, funded commitments and independently verified gates. Objections/open risks: actual cash, costs, legal entity obligations, reserve thresholds, provider contracts, tax and regulatory readiness not verified. Owner: economic repository maintainers with Federation governance. Safeguards: the rules above. Return: next exact-candidate design review; remedy: superseding decision or reversible docs/code correction, preserving lawful obligations and evidence.

This record documents intent and acceptance criteria only. No live balances, reserves, issuance, membership prices, payment or financial authorization are established by this document.

## Initial executable operator-accounting increment

The `treasury/headroom.mjs` module implements exact integer headroom and deterministic allocation calculations, with negative and conservation regressions wired into `npm run treasury:test` and local QA. It consumes caller-supplied amounts, does not obtain or authenticate actual financial snapshots, and never grants authority. It does not implement the ledger, persistence, transactional reservation, settlement, payment provider, membership prices, cash reconciliation or deployment. No production funds are moved and no monetary state-machine behavior is changed.
