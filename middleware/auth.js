// token validation for entra id

/**
 * Authentication middleware
 *
 * In PRODUCTION: validates the Bearer JWT from Entra ID using Microsoft's
 * public key endpoint. Requires these env vars:
 *   ENTRA_TENANT_ID   — your Azure tenant ID
 *   ENTRA_CLIENT_ID   — your API's App Registration client ID
 *   ENTRA_AUDIENCE    — your API's scope/audience (e.g. api://...)
 *
 * In DEVELOPMENT (no env vars set): accepts a simple mock header
 *   X-Mock-User-OID: mock-entra-oid-001
 * so you can test without a real Entra ID token.
 */

import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { getUserByOid } from '../data/store.js';

const DEV_MODE = !process.env.ENTRA_TENANT_ID;

// ── Production: JWKS client for Entra ID public keys ─────────────────────────
const jwks = jwksClient({
  jwksUri: `https://login.microsoftonline.com/${process.env.ENTRA_TENANT_ID || 'common'}/discovery/v2.0/keys`,
  cache: true,
  rateLimit: true,
});

function getSigningKey(header, callback) {
  jwks.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    callback(null, key.getPublicKey());
  });
}

// ── Middleware ────────────────────────────────────────────────────────────────
export function requireAuth(req, res, next) {
  // ── Dev/mock path ──────────────────────────────────────────────────────────
  if (DEV_MODE) {
    const mockOid = req.headers['x-mock-user-oid'] || 'mock-entra-oid-001';
    const user = getUserByOid(mockOid);
    if (!user) return res.status(401).json({ error: 'Unknown mock user OID' });
    req.user = user;
    return next();
  }

  // ── Production path: validate Bearer token ─────────────────────────────────
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(
    token,
    getSigningKey,
    {
      audience: process.env.ENTRA_AUDIENCE,
      issuer: `https://login.microsoftonline.com/${process.env.ENTRA_TENANT_ID}/v2.0`,
      algorithms: ['RS256'],
    },
    (err, decoded) => {
      if (err) {
        console.error('[Auth] Token verification failed:', err.message);
        return res.status(401).json({ error: 'Invalid or expired token' });
      }

      // Map the Entra ID "oid" claim to an app user
      const user = getUserByOid(decoded.oid);
      if (!user) {
        // First-time user: you'd create them in your DB here
        req.user = { id: decoded.oid, oid: decoded.oid, name: decoded.name, email: decoded.preferred_username };
      } else {
        req.user = user;
      }

      next();
    }
  );
}