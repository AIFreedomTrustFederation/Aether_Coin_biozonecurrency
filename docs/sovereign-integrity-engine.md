# V76.2 — Biozoegraphic Integrity and Sovereign Integrity Engine

Status: owner-directed vocabulary and proposed engineering contract, 2026-12-12. Documentation only. This is not an implemented engine, security audit, package release, monetary amendment, or production authorization.

## 1. Canonical Federation language

Biozoegraphics is the discipline of representing, authenticating, protecting and verifying sovereign relationships. Biozoegraphic Integrity is its security and evidence domain. Sovereign Authentication is the narrower identity/authenticity function. The Sovereign Integrity Engine (SIE) is a proposed portable interface for integrity, authentication, confidentiality, key lifecycle and attestation. CircleUnchain remains the relational infrastructure; Biozoecurrency remains the currency family; Aetherion integrates scoped services without inheriting human authority.

Use Federation vocabulary in public explanations, product surfaces, architecture and first-party interfaces. Preserve exact external standard names, API identifiers, algorithm names, historical provenance, dependency manifests, interoperability mappings and security audit terminology when precision requires them. Never obscure the implementation or claim that a renamed capability is a new security primitive. Existing machine-readable identifiers are unchanged until a separately reviewed, compatible migration.

| Canonical term | Meaning / technical correspondence |
| --- | --- |
| Biozoegraphic Integrity | Security, authenticity, confidentiality and verifiability of sovereign relationships |
| Sovereign Integrity Engine | Proposed portable security interface, not a novel algorithm |
| Sovereign Integrity Provider | Platform adapter to reviewed security implementations |
| Sovereign Signature | Digital signature authenticating specified bytes under a verification key |
| Witness Key | Public verification key; public encryption/agreement keys remain separately typed |
| Sovereign Key | Private signing/decryption/agreement key, scoped by purpose; never exposed in receipts |
| Integrity Fingerprint | Digest of canonical bytes; not evidence of truth, consent or identity |
| Sovereign Sealing | Authenticated encryption for an authorized recipient or context |
| Authorized Unsealing | Authenticated decryption after authorization; never release unauthenticated plaintext |
| Integrity Verification | Signature, digest and authenticated-envelope checks |
| Verifiable Attestation | Scoped evidence with an explicit issuer, claim, audience, policy and verification procedure |
| Sovereign Vessel | Participant interface, not automatically a custody service |
| Circle Harmonics | Reconciliation and independently reviewed distributed finality, not a security primitive |

Avoid conflating identity, possession of a key, authorization, evidence truth, and monetary eligibility. A witness key verifies signatures; possession of a sovereign key does not establish personhood, consent or authority. Signing is not sealing. Digests of low-entropy private data are not anonymous. A valid signature is not proof of a claim's truth.

## 2. Portable engine boundaries

Proposed first-party namespace: `@aift/sovereign-integrity`, subject to registry ownership, licensing and acceptance. AetherCoin repository owns the initial native protocol interface; AIFT-Genesis retains identity and eligibility authority; AIFT-Runtime/VPS own platform execution; AIFT-Forge owns artifact verification and distribution. Reuse the existing private `@aift/circle-core` reference in PR #56; do not create a second kernel or duplicate security implementations. Start with a narrow adapter/export only if evidence justifies extraction.

Proposed capabilities: canonical byte encoding; fingerprint generation; signature verification and separately scoped signing; authenticated sealing and unsealing; purpose-specific key generation, rotation and revocation; attestation verification. Explicit capability metadata must distinguish unsupported, denied, pending and verified outcomes. Unsupported operations fail closed. No implicit provider downgrade or fallback; no secrets in logs, public receipts or model context. The engine cannot grant consent, settle value, mint currency or approve its own work.

Use independently reviewed, established implementations and standards. Existing Ed25519 and SHA-256 reference behavior must remain byte-compatible. New sealing and key-agreement profiles require a reviewed choice of algorithms, nonce/key management, domain separation, authenticated context, threat model, test vectors and independent acceptance. Keep signing and sealing keys distinct. Do not implement custom primitives or assume platform availability.

## 3. Cross-runtime acceptance

| Runtime | Proposed verification |
| --- | --- |
| Node.js | Preserve exact existing signatures, fingerprints and negative vectors |
| Browser | Sovereign Integrity Provider using the platform's standardized security facilities |
| Cloudflare Workers/workerd | Runtime provider with actual worker execution and capability checks |
| Go | Independent canonical encoding and verification implementation using reviewed libraries |
| Android/Termux | Actual supported device/runtime tests, secure key-storage boundary and offline verification |

Use shared immutable fixtures with canonical byte sequences, public test keys, signatures, expected fingerprints, success/denial outcomes and versioned errors. Test forged and wrong-domain signatures, modified bytes, unsupported algorithms, malformed or noncanonical inputs, key revocation and rotation, replay, stale authorization and provider failure. Sealing profiles additionally require tamper, wrong-recipient, nonce and authentication-failure tests. Production keys must never be fixtures. Preserve the existing native reference and monetary tests. A platform name or passing build is not conformance evidence.

Document the real provider, implementation version, limitations and standard identifiers in the technical compatibility inventory. Public wording must never conceal security-relevant facts. No package publication, production activation, custody, issuance, exchange, or monetary mutation is authorized here.

## 4. Source baseline

- [Integrated V70 doctrine](https://github.com/AIFreedomTrustFederation/AI-Freedom-Trust/blob/d9ab45734ebfe0b59c0bdae4cdc15f95d7049676/docs/v70-biozoegraphics-circleunchain-redshift.md)
- [Integrated V70 engineering](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/blob/05360c400ecf908f62a59707bc4701a11a037506/docs/v70-biozoegraphic-natives-implementation.md)
- [CircleUnchain standard v0.1](https://github.com/AIFreedomTrustFederation/biozone-harmony-boost/blob/7617f570df45d68b02c5ed54a255435b891cc977/docs/circleunchain/standard-v0.1.md)
- [Existing native foundation PR #56](https://github.com/AIFreedomTrustFederation/Aether_Coin_biozonecurrency/pull/56)
- [Monetary Constitution](../MONETARY-CONSTITUTION.md)

Acceptance requires actual artifacts, independent review and protected integration. This vocabulary is not an authorization to change security guarantees.
