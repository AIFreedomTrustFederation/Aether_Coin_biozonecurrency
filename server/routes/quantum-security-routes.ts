import { Router } from 'express';
import type { Request, Response } from 'express';

const router = Router();
router.get('/info', (_req, res) => res.status(200).json({
  available: false,
  status: 'unavailable',
  algorithms: { encryption: [], signatures: [] },
  securityLevels: [],
  reason: 'No independently verified post-quantum provider is configured'
}));
const unavailable = (_req: Request, res: Response) => res.set('Cache-Control', 'no-store').status(503).json({
  error: 'Security operation unavailable', code: 'PQC_UNAVAILABLE'
});
router.all([
  '/info', '/keys', '/encrypt', '/decrypt', '/sign', '/verify',
  '/auth/token', '/auth/verify', '/protected', '/password/hash', '/password/verify'
], unavailable);
// Intentional containment: sibling AI and monitoring operations include unauthenticated
// action/event intake and unsupported security claims. Do not restore them via fallthrough.
// The owner must accept this service impact before release.
router.use(['/ai', '/monitoring'], unavailable);
export default router;
