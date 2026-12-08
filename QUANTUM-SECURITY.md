# Cryptographic capability status

The legacy post-quantum interfaces are unavailable. Earlier simulated key generation, encryption, signature verification and placeholder bearer authentication are removed from the affected core modules. They must not be used to establish trust.

- Standard SHA-512 hashing and the existing scrypt password migration implementation remain standard cryptography, not evidence of post-quantum authentication.
- Legacy algorithm identifiers remain for compatibility and return explicit unavailable errors (or false for verification).
- No legacy simulated key, signature or token can be trusted or migrated as an authenticated credential.
- Public quantum-security routes report unavailable and refuse operations.
- Before reactivation, integrate a maintained, independently reviewed implementation of ML-KEM (FIPS 203), ML-DSA (FIPS 204) or SLH-DSA (FIPS 205) as applicable; verify the actual runtime, known-answer vectors, invalid signatures, altered ciphertext, key lifecycle, application authorization, migration and rollback.
- Do not claim quantum-proof security, infer negotiated TLS from provider support, or invent hybrid schemes.
- Audit remaining wallet, vault, payment, validator, client UI and historical documentation independently before authorizing related functionality. This change does not establish production deployment or incident containment.

Test-only fixtures may exercise real security logic, but no production code may simulate success, balances, payments, authorization, verification, keys or signatures.

## Legacy payment and vault boundaries

Legacy quantum-labeled payment routes and service methods refuse operations before contacting payment providers or recording a payment. Other approved payment pathways are not changed.

The legacy vault generated a different random encryption key during retrieval than during storage. Vault operations are disabled pending a separately approved migration using genuine secret-managed authenticated encryption. Existing files are preserved; recovery is not assumed. Inventory affected credentials privately, rotate at the provider where necessary, and enroll them into an independently verified vault. Do not erase existing ciphertext or metadata without authorized retention/deletion procedures.
