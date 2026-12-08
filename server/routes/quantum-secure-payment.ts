import type { Express, Request, Response } from 'express';

// Refuse before contacting any payment provider or creating any payment record.
export function registerQuantumSecurePaymentRoutes(app: Express) {
  const unavailable = (_req: Request, res: Response) => res.status(503).json({
    error: 'Quantum-secured payments unavailable',
    code: 'PQC_UNAVAILABLE'
  });
  app.post('/api/payments/quantum-secure/stripe', unavailable);
  app.post('/api/payments/quantum-secure/open-source', unavailable);
  app.get('/api/payments/quantum-secure/verify/:paymentId', unavailable);
}
