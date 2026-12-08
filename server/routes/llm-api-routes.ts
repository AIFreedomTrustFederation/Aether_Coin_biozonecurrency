import { Router } from 'express';
import type { Request, Response } from 'express';

// Legacy LLM credential routes used incompatible service contracts, a separate
// password-based administrator session path, and incomplete secret redaction.
// Keep the mounted boundary explicit and unavailable until identity, storage,
// revocation and credential migration have been independently verified.
export function legacyLlmCredentialsUnavailable(_req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  return res.status(503).json({
    available: false,
    code: 'LLM_CREDENTIALS_UNAVAILABLE',
    message: 'Legacy LLM credential management is unavailable pending security verification.'
  });
}

const llmApiRouter = Router();
llmApiRouter.use(legacyLlmCredentialsUnavailable);
export default llmApiRouter;
