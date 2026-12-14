import { DatabaseSync } from 'node:sqlite';
import mongoose from 'mongoose';

const sqlite = new DatabaseSync('./data/site.db', { readOnly: true });

try {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'technoxnom_db',
    serverSelectionTimeoutMS: 15000
  });

  const mongo = mongoose.connection.db;

  const tables = ['content', 'settings', 'users', 'sessions', 'enquiries'];

  for (const name of tables) {
    const exists = await mongo.listCollections({ name }).hasNext();
    if (exists && await mongo.collection(name).countDocuments() > 0) {
      throw new Error(
        `MongoDB collection "${name}" already contains data. Migration stopped safely.`
      );
    }
  }

  const content = sqlite.prepare('SELECT * FROM content').all().map(r => ({
    _id: r.id,
    type: r.type,
    slug: r.slug,
    title: r.title,
    data: JSON.parse(r.data),
    published: Boolean(r.published),
    sort: r.sort,
    updated_at: r.updated_at
  }));

  const settings = sqlite.prepare('SELECT * FROM settings').all().map(r => ({
    _id: r.key,
    key: r.key,
    value: r.value
  }));

  const users = sqlite.prepare('SELECT * FROM users').all().map(r => ({
    _id: r.id,
    email: r.email,
    password: r.password
  }));

  const sessions = sqlite.prepare('SELECT * FROM sessions').all().map(r => ({
    _id: r.token,
    token: r.token,
    user_id: r.user_id,
    expires: r.expires
  }));

  const enquiries = sqlite.prepare('SELECT * FROM enquiries').all().map(r => ({
    _id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    service: r.service,
    message: r.message,
    status: r.status,
    created_at: r.created_at
  }));

  const data = { content, settings, users, sessions, enquiries };

  for (const [name, rows] of Object.entries(data)) {
    if (rows.length) {
      await mongo.collection(name).insertMany(rows);
    }
    console.log(`${name}: ${rows.length} records migrated`);
  }

  await mongo.collection('content').createIndex(
    { type: 1, slug: 1 }, { unique: true }
  );
  await mongo.collection('users').createIndex(
    { email: 1 }, { unique: true }
  );

  console.log('\nSUCCESS: SQLite data migrated to MongoDB Atlas.');
  console.log('Database: technoxnom_db');

} catch (error) {
  console.error('\nMigration stopped:', error.message);
  process.exitCode = 1;
} finally {
  sqlite.close();
  await mongoose.disconnect();
}
