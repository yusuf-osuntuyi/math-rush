import crypto from 'node:crypto';
import express from 'express';
import { OAuth2Client } from 'google-auth-library';

if (typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env');
  } catch {
    // .env is optional
  }
}

const PORT = Number(process.env.PORT || 3001);
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || '';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const oauthClient = new OAuth2Client(GOOGLE_CLIENT_ID);

/**
 * Verify a Google Identity Services JWT ID token using Google's official OAuth2Client.
 */
export async function verifyGoogleIdToken(credential, audience = GOOGLE_CLIENT_ID, client = oauthClient) {
  if (!audience) {
    throw new Error('GOOGLE_CLIENT_ID is not configured on the server.');
  }
  if (!credential || typeof credential !== 'string') {
    throw new Error('Missing Google ID token credential.');
  }

  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new Error('Google ID token payload is missing email.');
  }
  if (payload.email_verified === false) {
    throw new Error('Google account email is not verified.');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split('@')[0],
    avatar: payload.picture || null,
  };
}

/**
 * Create a signed HMAC-SHA256 session token valid for 7 days.
 */
export function createSessionToken(user, secret = SESSION_SECRET) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const nowSec = Math.floor(Date.now() / 1000);
  const body = Buffer.from(
    JSON.stringify({
      sub: user.sub,
      email: user.email,
      name: user.name,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 7,
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (FRONTEND_ORIGIN === origin || origin.startsWith('http://localhost:'))) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  app.post('/api/auth/google', async (req, res) => {
    try {
      const { credential } = req.body ?? {};
      if (!credential || typeof credential !== 'string') {
        return res.status(400).json({ error: 'Missing Google ID token credential.' });
      }
      if (!GOOGLE_CLIENT_ID) {
        return res.status(500).json({ error: 'Server GOOGLE_CLIENT_ID is not configured.' });
      }

      const user = await verifyGoogleIdToken(credential, GOOGLE_CLIENT_ID, oauthClient);
      const sessionToken = createSessionToken(user);

      res.cookie('math_rush_session', sessionToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });

      return res.status(200).json({
        user: {
          email: user.email,
          name: user.name,
          avatar: user.avatar,
        },
        sessionToken,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid or expired Google token.';
      return res.status(401).json({ error: message });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  return app;
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectRun) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Math Rush auth server listening on http://localhost:${PORT}`);
  });
}
