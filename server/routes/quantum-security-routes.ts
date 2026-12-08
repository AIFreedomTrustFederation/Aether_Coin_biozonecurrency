import { Router } from 'express';

const router = Router();
router.get('/info', (_req, res) => res.status(200).json({
  available: false,
  status: 'unavailable',
  algorithms: { encryption: [], signatures: [] },
  securityLevels: [],
  reason: 'No independently verified post-quantum provider is configured'
}));
router.use((_req, res) => res.status(503).json({ error: 'Security operation unavailable', code: 'PQC_UNAVAILABLE' }));
export default router;
