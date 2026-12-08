import { Router } from 'express';
import { legacyLlmCredentialsUnavailable } from './llm-credentials-unavailable';

// Legacy LLM credential routes used incompatible service contracts, a separate
// password-based administrator session path, and incomplete secret redaction.
// Keep the mounted boundary explicit and unavailable until identity, storage,
// revocation and credential migration have been independently verified.

const llmApiRouter = Router();
llmApiRouter.use(legacyLlmCredentialsUnavailable);
export default llmApiRouter;
