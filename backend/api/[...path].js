
import { randomBytes } from 'node:crypto';
import { openDb } from '../src/db.js';
import { createApp } from '../src/app.js';
import { saveAdmin } from '../src/auth.js';

let appPromise;

async function initializeApp() {
  const db = await openDb();

  // Create the first admin only if no admin exists.
  const adminCount = await db.collection('users').countDocuments();

  if (adminCount === 0) {
    const email = process.env.ADMIN_EMAIL || 'admin@techxnom.local';
    const password =
      process.env.ADMIN_PASSWORD || randomBytes(16).toString('base64url');

    await saveAdmin(db, email, password);

    console.log('Initial admin account created:', email);

    if (!process.env.ADMIN_PASSWORD) {
      console.warn(
        'Set ADMIN_PASSWORD in Vercel Environment Variables.'
      );
    }
  }

  const siteUrl = (
    process.env.SITE_URL || 'https://your-frontend-domain.vercel.app'
  ).replace(/\/+$/, '');

  return createApp(db, { siteUrl });
}

export default async function handler(req, res) {
  try {
    if (!appPromise) {
      appPromise = initializeApp();
    }

    const app = await appPromise;
    return app(req, res);
  } catch (error) {
    console.error('Backend initialization error:', error);

    return res.status(500).json({
      error: 'Backend initialization failed.'
    });
  }
}
