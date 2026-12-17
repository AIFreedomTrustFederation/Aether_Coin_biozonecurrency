import { Router } from 'express';
import { legacyLlmCredentialsUnavailable } from './llm-credentials-unavailable';

// Legacy LLM credential routes used incompatible service contracts, a separate
// password-based administrator session path, and incomplete secret redaction.
// Keep the mounted boundary explicit and unavailable until identity, storage,
// revocation and credential migration have been independently verified.

const llmApiRouter = Router();
// Refuse every method on the former credential endpoints, not unrelated paths.
llmApiRouter.all([
  '/keys', '/admin/keys', '/keys/:id/revoke',
  '/admin/keys/:id/access-level', '/admin/keys/:id/usage-limit',
  '/keys/:id/usage', '/keys/:id/connections',
  '/admin/direct-key-generation', '/keys/:keyId/connections/:connectionId'
], legacyLlmCredentialsUnavailable);
export default llmApiRouter;
