import type { Request, Response } from 'express';

export function legacyLlmCredentialsUnavailable(_req: Request, res: Response) {
  res.set('Cache-Control', 'no-store');
  return res.status(503).json({
    available: false,
    code: 'LLM_CREDENTIALS_UNAVAILABLE',
    message: 'Legacy LLM credential management is unavailable pending security verification.'
  });
}
