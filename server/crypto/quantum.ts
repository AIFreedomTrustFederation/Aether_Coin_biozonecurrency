// Explicit re-export avoids resolving the legacy hard-coded encryption module.
// Standard cryptography remains available through the reviewed implementation.
export * from './quantum/index';
