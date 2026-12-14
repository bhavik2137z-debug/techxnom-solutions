// Create an admin or reset a password:  npm run create-admin -- you@company.com "a long password"
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb } from '../src/db.js';
import { saveAdmin } from '../src/auth.js';

const [email, password] = process.argv.slice(2);
try {
  saveAdmin(openDb(join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'site.db')), email, password);
  console.log(`Saved admin ${email}`);
} catch (e) { console.error(e.message); process.exit(1); }
