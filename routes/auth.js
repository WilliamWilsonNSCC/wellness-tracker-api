import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getAllUsers } from '../data/store.js';
 
const router = Router();
 
// ── GET /api/auth/me ──────────────────────────────────────────────────────────
// Returns the currently authenticated user's profile.
// In dev mode, pass X-Mock-User-OID header to switch users.
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});
 
// ── GET /api/auth/mock-users ──────────────────────────────────────────────────
// Dev-only: list available mock users and their OIDs for testing
router.get('/mock-users', (_req, res) => {
  if (process.env.ENTRA_TENANT_ID) {
    return res.status(404).json({ error: 'Not available in production' });
  }
  res.json({ users: getAllUsers() });
});
 
export default router;