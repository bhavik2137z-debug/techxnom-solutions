// import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';

// const HOURS = 8;
// export const COOKIE = 'tx_session';

// export function hashPassword(password) {
//   const salt = randomBytes(16);
//   return `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`;
// }
// export function checkPassword(password, stored) {
//   const [salt, hash] = stored.split(':');
//   return timingSafeEqual(scryptSync(password, Buffer.from(salt, 'hex'), 64), Buffer.from(hash, 'hex'));
// }
// const digest = (t) => createHash('sha256').update(t).digest('hex');

// export function startSession(db, res, userId) {
//   const token = randomBytes(32).toString('hex');
//   db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
//   db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(digest(token), userId, Date.now() + HOURS * 3600e3);
//   res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: process.env.HTTPS === '1', maxAge: HOURS * 3600e3, path: '/' });
// }
// export function endSession(db, req, res) {
//   const t = req.cookies?.[COOKIE];
//   if (t) db.prepare('DELETE FROM sessions WHERE token=?').run(digest(t));
//   res.clearCookie(COOKIE, { path: '/' });
// }
// export const requireAuth = (db) => (req, res, next) => {
//   const t = req.cookies?.[COOKIE];
//   const row = t && db.prepare('SELECT u.id, u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?').get(digest(t), Date.now());
//   if (!row) return res.status(401).json({ error: 'Sign in to continue.' });
//   req.user = row;
//   next();
// };

// export function saveAdmin(db, email, password) {
//   if (!/^\S+@\S+\.\S+$/.test(email || '')) throw new Error('Enter a valid admin email.');
//   if (!password || password.length < 12) throw new Error('Password must be at least 12 characters.');
//   db.prepare('INSERT INTO users (email, password) VALUES (?,?) ON CONFLICT(email) DO UPDATE SET password=excluded.password')
//     .run(email.toLowerCase(), hashPassword(password));
//   db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE email=?)').run(email.toLowerCase());
// }

import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
  createHash
} from 'node:crypto';

import { nextId } from './db.js';

const HOURS = 8;
const SESSION_DURATION = HOURS * 3600 * 1000;

export const COOKIE = 'tx_session';

export function hashPassword(password) {
  const salt = randomBytes(16);

  return `${salt.toString('hex')}:${scryptSync(
    password,
    salt,
    64
  ).toString('hex')}`;
}

export function checkPassword(password, stored) {
  try {
    if (
      typeof password !== 'string' ||
      typeof stored !== 'string'
    ) {
      return false;
    }

    const [salt, hash] = stored.split(':');

    if (!salt || !hash) return false;

    const expected = Buffer.from(hash, 'hex');
    const actual = scryptSync(
      password,
      Buffer.from(salt, 'hex'),
      64
    );

    return (
      expected.length === actual.length &&
      timingSafeEqual(actual, expected)
    );
  } catch {
    return false;
  }
}

const digest = (token) =>
  createHash('sha256').update(token).digest('hex');

// Create session in MongoDB.
export async function startSession(db, res, userId) {
  const token = randomBytes(32).toString('hex');
  const expires = Date.now() + SESSION_DURATION;

  await db.collection('sessions').deleteMany({
    expires: { $lt: Date.now() }
  });

  await db.collection('sessions').insertOne({
    _id: digest(token),
    user_id: userId,
    expires
  });

  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.HTTPS === '1',
    maxAge: SESSION_DURATION,
    path: '/'
  });
}

// Delete session from MongoDB.
export async function endSession(db, req, res) {
  const token = req.cookies?.[COOKIE];

  if (token) {
    await db.collection('sessions').deleteOne({
      _id: digest(token)
    });
  }

  res.clearCookie(COOKIE, { path: '/' });
}

// Verify admin session using MongoDB.
export const requireAuth = (db) => async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE];

    if (!token) {
      return res.status(401).json({
        error: 'Sign in to continue.'
      });
    }

    const session = await db.collection('sessions').findOne({
      _id: digest(token),
      expires: { $gt: Date.now() }
    });

    if (!session) {
      return res.status(401).json({
        error: 'Sign in to continue.'
      });
    }

    const user = await db.collection('users').findOne({
      _id: session.user_id
    });

    if (!user) {
      return res.status(401).json({
        error: 'Sign in to continue.'
      });
    }

    req.user = {
      id: user._id,
      email: user.email
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Create or update admin in MongoDB.
export async function saveAdmin(db, email, password) {
  if (!/^\S+@\S+\.\S+$/.test(email || '')) {
    throw new Error('Enter a valid admin email.');
  }

  if (!password || password.length < 12) {
    throw new Error('Password must be at least 12 characters.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);

  const users = db.collection('users');

  const existing = await users.findOne({
    email: normalizedEmail
  });

  let userId;

  if (existing) {
    userId = existing._id;

    await users.updateOne(
      { _id: userId },
      { $set: { password: passwordHash } }
    );
  } else {
    userId = await nextId(db, 'users');

    await users.insertOne({
      _id: userId,
      email: normalizedEmail,
      password: passwordHash
    });
  }

  // Invalidate old sessions after password change.
  await db.collection('sessions').deleteMany({
    user_id: userId
  });

  return userId;
}
