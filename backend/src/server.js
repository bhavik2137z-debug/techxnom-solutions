// import { join, dirname } from 'node:path';
// import { fileURLToPath } from 'node:url';
// import { randomBytes } from 'node:crypto';
// import { openDb } from './db.js';
// import { createApp } from './app.js';
// import { saveAdmin } from './auth.js';

// const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// const port = Number(process.env.PORT) || 4000;
// const db = openDb(join(root, 'data', 'site.db'));

// if (!db.prepare('SELECT 1 FROM users LIMIT 1').get()) {
//   const email = process.env.ADMIN_EMAIL || 'admin@techxnom.local';
//   const password = process.env.ADMIN_PASSWORD || randomBytes(12).toString('base64url');
//   saveAdmin(db, email, password);
//   console.log(`\nAdmin account created\n  Email:    ${email}`);
//   if (!process.env.ADMIN_PASSWORD) console.log(`  Password: ${password}\n  Shown once. Save it, then change it in Admin > Account.\n`);
// }

// const siteUrl = (process.env.SITE_URL || `http://localhost:${port}`).replace(/\/+$/, '');
// const app = await createApp(db, { siteUrl });
// app.listen(port, () => console.log(`Website: http://localhost:${port}\nAdmin:   http://localhost:${port}/admin`));




import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

import { openDb } from './db.js';
import { createApp } from './app.js';
import { saveAdmin } from './auth.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 4000;

// Connect to MongoDB Atlas.
const db = await openDb();

// Create the first admin only if no admin exists.
const adminCount = await db.collection('users').countDocuments();

if (adminCount === 0) {
  const email = process.env.ADMIN_EMAIL || 'admin@techxnom.local';
  const password =
    process.env.ADMIN_PASSWORD || randomBytes(16).toString('base64url');

  await saveAdmin(db, email, password);

  console.log(`\nAdmin account created\n  Email: ${email}`);

  if (!process.env.ADMIN_PASSWORD) {
    console.log(
      `  Password: ${password}\n  Save this password securely.\n`
    );
  }
}

const siteUrl = (
  process.env.SITE_URL || `http://localhost:${port}`
).replace(/\/+$/, '');

const app = await createApp(db, { siteUrl });

app.listen(port, () => {
  console.log(
    `Website: http://localhost:${port}\nAdmin:   http://localhost:${port}/admin`
  );
});
