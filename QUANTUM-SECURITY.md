# Cryptographic capability status

The legacy post-quantum interfaces are unavailable. Earlier simulated key generation, encryption, signature verification and placeholder bearer authentication are removed from the affected core modules. They must not be used to establish trust.

- Standard SHA-512 hashing and the existing scrypt password migration implementation remain standard cryptography, not evidence of post-quantum authentication.
- Legacy algorithm identifiers remain for compatibility and return explicit unavailable errors (or false for verification).
- No legacy simulated key, signature or token can be trusted or migrated as an authenticated credential.
- Public quantum-security routes report unavailable and refuse former security operations. Unknown paths fall through; legacy AI and monitoring namespaces are explicitly contained pending authorization and service-impact review.
- Before reactivation, integrate a maintained, independently reviewed implementation of ML-KEM (FIPS 203), ML-DSA (FIPS 204) or SLH-DSA (FIPS 205) as applicable; verify the actual runtime, known-answer vectors, invalid signatures, altered ciphertext, key lifecycle, application authorization, migration and rollback.
- Do not claim quantum-proof security, infer negotiated TLS from provider support, or invent hybrid schemes.
- Audit remaining wallet, vault, payment, validator, client UI and historical documentation independently before authorizing related functionality. This change does not establish production deployment or incident containment.

Test-only fixtures may exercise real security logic, but no production code may simulate success, balances, payments, authorization, verification, keys or signatures.

## Legacy payment and vault boundaries

Legacy quantum-labeled payment routes and service methods refuse operations before contacting payment providers or recording a payment. Other approved payment pathways are not changed.

The legacy vault generated a different random encryption key during retrieval than during storage. Vault operations are disabled pending a separately approved migration using genuine secret-managed authenticated encryption. Existing files are preserved; recovery is not assumed. Inventory affected credentials privately, rotate at the provider where necessary, and enroll them into an independently verified vault. Do not erase existing ciphertext or metadata without authorized retention/deletion procedures.

## Legacy LLM credential management containment

The existing server mounts `/api/llm` in `server/routes.ts`. For every method on former credential endpoint paths that reach the legacy router, it returns HTTP 503 with no-store. Earlier security middleware may reject requests first (for example, HTTP 403); unknown LLM paths fall through to the API 404 handler. This removes its alternate administrator authentication path and unsafe credential response paths, and avoids relying on incompatible service contracts. The candidate does not change stored credentials or sessions, and does not establish production exposure or deployment. The containment also disables legacy key creation, listing, revocation, usage and connection-management routes; verify service impact and an authorized operator revocation/rotation path before release. No existing keys are deemed safe or automatically revoked. Restore only through genuine identity and authorization, secret-safe storage and responses, bounded abuse controls, verified ownership, revocation and migration tests. Recover source from Git history if needed, but do not restore the insecure routes as a production rollback.

## Explicit legacy AI and monitoring containment

The existing `/api/quantum/ai` and `/api/quantum/monitoring` mounts remain unavailable by design, not as an accidental consequence of a pathless catch-all. Their action, guidance and event-intake handlers are not independently authorized; the action handler can fall back to a request-supplied user identifier. Other retired security operations refuse all methods; GET /api/quantum/info reports unavailable without asserting cryptographic capability. Do not restore the sibling handlers, reorder the mounts or infer authorization from validation of input shape. Owner service-impact acceptance and independent authorization, identity binding, abuse prevention and runtime testing are required before release or later reactivation.

## Legacy standalone request validator and gateway

The legacy request validator refuses authentication at every security level. Its earlier scoring of caller-supplied fields was not cryptographic verification. The standalone `api-gateway/src/index.ts` entrypoint binds only to loopback and returns HTTP 503 with no-store, without forwarding requests, reading request credentials or claiming gateway validation. This is intentional service containment, not a replacement gateway. The separate blockchain service registry, consensus/crypto, certification and threat-analysis paths remain outside this narrow correction and require independent audit before any trust claim. No production exposure or incident containment is established. Re-enable only after genuine authentication, reviewed origin and proxy policy, locked component build and runtime negative acceptance, service-impact review and release authorization.
