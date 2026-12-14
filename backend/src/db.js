// import { DatabaseSync } from 'node:sqlite';
// import { mkdirSync } from 'node:fs';
// import { dirname } from 'node:path';
// import * as seed from './seed.js';

// export function openDb(file) {
//   if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
//   const db = new DatabaseSync(file);
//   db.exec(`
//     PRAGMA journal_mode = WAL;
//     PRAGMA foreign_keys = ON;
//     CREATE TABLE IF NOT EXISTS content (
//       id INTEGER PRIMARY KEY, type TEXT NOT NULL, slug TEXT NOT NULL, title TEXT NOT NULL,
//       data TEXT NOT NULL DEFAULT '{}', published INTEGER NOT NULL DEFAULT 1,
//       sort INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')),
//       UNIQUE(type, slug));
//     CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
//     CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL);
//     CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
//     CREATE TABLE IF NOT EXISTS enquiries (
//       id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, service TEXT,
//       message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now')));
//   `);
//   if (!db.prepare('SELECT 1 FROM settings LIMIT 1').get()) {
//     const add = db.prepare('INSERT INTO content (type, slug, title, data, sort) VALUES (?,?,?,?,?)');
//     const groups = { service: seed.services, industry: seed.industries, project: seed.projects, testimonial: seed.testimonials, post: seed.posts };
//     db.exec('BEGIN');
//     for (const [type, list] of Object.entries(groups))
//       list.forEach((r, i) => add.run(type, r.slug, r.title, JSON.stringify(r.data), i));
//     const set = db.prepare('INSERT INTO settings VALUES (?,?)');
//     for (const [k, v] of Object.entries(seed.settings)) set.run(k, v);
//     db.exec('COMMIT');
//   }
//   return db;
// }

// export const parseRow = (r) => r && ({ ...r, data: JSON.parse(r.data), published: !!r.published });
// export const list = (db, type) =>
//   db.prepare('SELECT * FROM content WHERE type=? AND published=1 ORDER BY sort, id').all(type).map(parseRow);
// export const one = (db, type, slug) =>
//   parseRow(db.prepare('SELECT * FROM content WHERE type=? AND slug=?').get(type, slug));
// export const getSettings = (db) =>
//   Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map((r) => [r.key, r.value]));





import mongoose from 'mongoose';
import * as seed from './seed.js';

export async function openDb() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      'MONGODB_URI is missing. Add your MongoDB Atlas URI to backend/.env'
    );
  }

  await mongoose.connect(uri);

  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('MongoDB connection was not established.');
  }

  // Indexes for faster lookups and duplicate protection.
  await db.collection('content').createIndex(
    { type: 1, slug: 1 },
    { unique: true }
  );

  await db.collection('users').createIndex(
    { email: 1 },
    { unique: true }
  );

  await db.collection('enquiries').createIndex(
    { created_at: -1 }
  );

  // Do not overwrite existing migrated records.
  const contentCount = await db.collection('content').countDocuments();
  const settingsCount = await db.collection('settings').countDocuments();

  if (contentCount === 0 && settingsCount === 0) {
    const groups = {
      service: seed.services,
      industry: seed.industries,
      project: seed.projects,
      testimonial: seed.testimonials,
      post: seed.posts
    };

    const records = [];
    let id = 1;

    for (const [type, items] of Object.entries(groups)) {
      items.forEach((item, index) => {
        records.push({
          _id: id++,
          type,
          slug: item.slug,
          title: item.title,
          data: item.data,
          published: true,
          sort: index,
          updated_at: new Date().toISOString()
        });
      });
    }

    if (records.length) {
      await db.collection('content').insertMany(records);
    }

    const settings = Object.entries(seed.settings).map(([key, value]) => ({
      _id: key,
      key,
      value
    }));

    if (settings.length) {
      await db.collection('settings').insertMany(settings);
    }

    console.log('Default content and settings added.');
  }

  console.log('Connected to MongoDB Atlas:', db.databaseName);

  return db;
}

export function parseRow(row) {
  if (!row) return null;

  const { _id, ...fields } = row;

  return {
    ...fields,
    id: _id,
    data: typeof fields.data === 'string'
      ? JSON.parse(fields.data)
      : (fields.data ?? {}),
    published: Boolean(fields.published)
  };
}

export async function list(db, type) {
  const rows = await db.collection('content')
    .find({ type, published: true })
    .sort({ sort: 1, _id: 1 })
    .toArray();

  return rows.map(parseRow);
}

export async function one(db, type, slug) {
  const row = await db.collection('content').findOne({ type, slug });
  return parseRow(row);
}

export async function getSettings(db) {
  const rows = await db.collection('settings').find({}).toArray();

  return Object.fromEntries(
    rows.map((row) => [row.key ?? row._id, row.value])
  );
}

export async function nextId(db, collectionName) {
  const collection = db.collection(collectionName);
  const counters = db.collection('counters');

  const highest = await collection.find({
    _id: { $type: 'number' }
  }).sort({ _id: -1 }).limit(1).toArray();

  const currentMax = highest.length
    ? Number(highest[0]._id)
    : 0;

  await counters.updateOne(
    { _id: collectionName },
    { $max: { seq: currentMax } },
    { upsert: true }
  );

  const result = await counters.findOneAndUpdate(
    { _id: collectionName },
    { $inc: { seq: 1 } },
    { returnDocument: 'after' }
  );

  const counter = result?.value ?? result;

  if (!counter || typeof counter.seq !== 'number') {
    throw new Error(`Could not generate ID for ${collectionName}.`);
  }

  return counter.seq;
}
