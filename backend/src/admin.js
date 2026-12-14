// import { Router } from 'express';
// import rateLimit from 'express-rate-limit';
// import multer from 'multer';
// import { randomBytes } from 'node:crypto';
// import { writeFileSync, readdirSync, mkdirSync } from 'node:fs';
// import { join } from 'node:path';
// import { parseRow, getSettings } from './db.js';
// import { checkPassword, hashPassword, startSession, endSession, requireAuth, saveAdmin } from './auth.js';
// import { settings as defaultSettings } from './seed.js';

// const TYPES = ['service', 'industry', 'project', 'testimonial', 'post', 'page', 'landing'];
// const RESERVED = ['about', 'services', 'industries', 'portfolio', 'insights', 'contact', 'privacy', 'admin', 'api', 'assets', 'uploads'];
// const SLUG = /^[a-z0-9]+(?:-{1,2}[a-z0-9]+)*$/;
// const STATUSES = ['new', 'contacted', 'closed'];
// const DUMMY = hashPassword('not-a-real-password');

// // Decide the file type from its bytes, never from the name the browser sends.
// function imageType(b) {
//   if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
//   if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png';
//   if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
//   return null;
// }

// function validate(body) {
//   const { type, slug, title, data = {}, published = true, sort = 0 } = body || {};
//   if (!TYPES.includes(type)) return { error: 'Unknown content type.' };
//   if (typeof title !== 'string' || !title.trim() || title.length > 160) return { error: 'Add a title of up to 160 characters.' };
//   if (typeof slug !== 'string' || slug.length > 120 || !SLUG.test(slug)) return { error: 'The URL name can use lowercase letters, numbers and hyphens.' };
//   if (type === 'page' && RESERVED.includes(slug)) return { error: `"${slug}" is already used by the website.` };
//   if (type === 'service' && !['Technology', 'Marketing'].includes(data.group)) return { error: 'Choose Technology or Marketing.' };
//   if (typeof data !== 'object' || Array.isArray(data) || JSON.stringify(data).length > 60000) return { error: 'Content is too large.' };
//   const required = { service: ['summary', 'work', 'measure'], industry: ['audience', 'challenge', 'goal', 'care'], post: ['excerpt', 'body'], project: ['category', 'summary'], testimonial: ['quote'] };
//   for (const key of required[type] || []) if (!String(data[key] || '').trim()) return { error: `Fill in the "${key}" field.` };
//   if (type === 'service' && !(Array.isArray(data.deliverables) && data.deliverables.length && data.deliverables.every((d) => typeof d === 'string'))) return { error: 'Add at least one deliverable.' };
//   const bad = Object.entries(data).some(([k, v]) => k !== 'deliverables' && !['string', 'boolean', 'number'].includes(typeof v));
//   if (bad) return { error: 'Content has an unsupported value.' };
//   return { row: [type, slug, title.trim(), JSON.stringify(data), published ? 1 : 0, Number(sort) || 0] };
// }

// export default function adminRouter(db, { uploadDir }) {
//   mkdirSync(uploadDir, { recursive: true });
//   const r = Router();
//   const auth = requireAuth(db);

//   r.use((req, res, next) => {
//     res.set('Cache-Control', 'no-store');
//     // A custom header cannot be sent cross-site without a CORS preflight, which we never allow.
//     if (req.method !== 'GET' && req.get('X-Requested-With') !== 'techxnom') return res.status(403).json({ error: 'Request blocked.' });
//     next();
//   });

//   r.post('/login', rateLimit({ windowMs: 15 * 60e3, limit: 8, skipSuccessfulRequests: true, message: { error: 'Too many attempts. Try again in 15 minutes.' } }), (req, res) => {
//     const email = String(req.body?.email || '').toLowerCase();
//     const password = String(req.body?.password || '').slice(0, 200);
//     const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
//     const ok = checkPassword(password, user?.password || DUMMY);
//     if (!user || !ok) return res.status(401).json({ error: 'Email or password is incorrect.' });
//     startSession(db, res, user.id);
//     res.json({ email: user.email });
//   });

//   r.use(auth);
//   r.post('/logout', (req, res) => { endSession(db, req, res); res.json({ ok: true }); });
//   r.get('/me', (req, res) => res.json({ email: req.user.email }));

//   r.post('/password', (req, res) => {
//     const { current = '', next = '' } = req.body || {};
//     const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
//     if (!checkPassword(String(current), user.password)) return res.status(400).json({ error: 'Current password is incorrect.' });
//     try { saveAdmin(db, user.email, String(next)); } catch (e) { return res.status(400).json({ error: e.message }); }
//     startSession(db, res, user.id);
//     res.json({ ok: true });
//   });

//   r.get('/overview', (req, res) => res.json({
//     counts: Object.fromEntries(db.prepare('SELECT type, COUNT(*) n FROM content GROUP BY type').all().map((x) => [x.type, x.n])),
//     newEnquiries: db.prepare("SELECT COUNT(*) n FROM enquiries WHERE status='new'").get().n,
//     recent: db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 5').all(),
//   }));

//   r.get('/content/:type', (req, res) =>
//     res.json(db.prepare('SELECT * FROM content WHERE type=? ORDER BY sort, id').all(req.params.type).map(parseRow)));

//   const save = (sql, extra) => (req, res) => {
//     const { row, error } = validate(req.body);
//     if (error) return res.status(400).json({ error });
//     try {
//       const out = db.prepare(sql).run(...row, ...extra(req));
//       if (!out.changes) return res.status(404).json({ error: 'That item no longer exists.' });
//       res.json({ ok: true, id: Number(req.params.id || out.lastInsertRowid) });
//     } catch (e) {
//       if (/UNIQUE/.test(e.message)) return res.status(409).json({ error: 'That URL name is already in use.' });
//       throw e;
//     }
//   };
//   r.post('/content', save('INSERT INTO content (type,slug,title,data,published,sort) VALUES (?,?,?,?,?,?)', () => []));
//   r.put('/content/:id', save("UPDATE content SET type=?,slug=?,title=?,data=?,published=?,sort=?,updated_at=datetime('now') WHERE id=?", (req) => [Number(req.params.id)]));
//   r.delete('/content/:id', (req, res) => { db.prepare('DELETE FROM content WHERE id=?').run(Number(req.params.id)); res.json({ ok: true }); });

//   r.get('/settings', (req, res) => res.json(getSettings(db)));
//   r.put('/settings', (req, res) => {
//     const put = db.prepare('INSERT INTO settings VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
//     for (const key of Object.keys(defaultSettings))
//       if (typeof req.body?.[key] === 'string') put.run(key, req.body[key].slice(0, 1000));
//     res.json({ ok: true });
//   });

//   r.get('/enquiries', (req, res) => res.json(db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 1000').all()));
//   r.patch('/enquiries/:id', (req, res) => {
//     if (!STATUSES.includes(req.body?.status)) return res.status(400).json({ error: 'Unknown status.' });
//     db.prepare('UPDATE enquiries SET status=? WHERE id=?').run(req.body.status, Number(req.params.id));
//     res.json({ ok: true });
//   });
//   r.delete('/enquiries/:id', (req, res) => { db.prepare('DELETE FROM enquiries WHERE id=?').run(Number(req.params.id)); res.json({ ok: true }); });
//   r.get('/enquiries.csv', (req, res) => {
//     // Prefix formula characters so spreadsheets treat visitor input as text.
//     const cell = (v) => `"${String(v ?? '').replace(/^(\s*[=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`;
//     const cols = ['created_at', 'name', 'email', 'phone', 'service', 'message', 'status'];
//     const rows = db.prepare('SELECT * FROM enquiries ORDER BY id DESC').all();
//     res.attachment('enquiries.csv').send([cols.join(','), ...rows.map((x) => cols.map((c) => cell(x[c])).join(','))].join('\r\n'));
//   });

//   const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1 } });
//   r.get('/uploads', (req, res) => res.json(readdirSync(uploadDir).filter((f) => /\.(jpg|png|webp)$/.test(f)).map((f) => `/uploads/${f}`)));
//   r.post('/uploads', upload.single('file'), (req, res) => {
//     const ext = req.file && imageType(req.file.buffer);
//     if (!ext) return res.status(400).json({ error: 'Upload a JPG, PNG or WebP image.' });
//     const file = `${randomBytes(12).toString('hex')}.${ext}`;
//     writeFileSync(join(uploadDir, file), req.file.buffer);
//     res.json({ url: `/uploads/${file}` });
//   });

//   return r;
// }



  import { Router } from 'express';
  import rateLimit from 'express-rate-limit';
  import multer from 'multer';
  import { randomBytes } from 'node:crypto';
  import {
    writeFileSync,
    readdirSync,
    mkdirSync
  } from 'node:fs';
  import { join } from 'node:path';

  import {
    parseRow,
    getSettings,
    nextId
  } from './db.js';

  import {
    checkPassword,
    hashPassword,
    startSession,
    endSession,
    requireAuth,
    saveAdmin
  } from './auth.js';

  import { settings as defaultSettings } from './seed.js';

  const TYPES = [
    'service',
    'industry',
    'project',
    'testimonial',
    'post',
    'page',
    'landing'
  ];

  const RESERVED = [
    'about', 'services', 'industries', 'portfolio',
    'insights', 'contact', 'privacy', 'admin',
    'api', 'assets', 'uploads'
  ];

  const SLUG = /^[a-z0-9]+(?:-{1,2}[a-z0-9]+)*$/;
  const STATUSES = ['new', 'contacted', 'closed'];

  const DUMMY = hashPassword('not-a-real-password');

  // Validate image type from its actual bytes.
  function imageType(buffer) {
    if (
      buffer.length > 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) return 'jpg';

    if (
      buffer.length > 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
    ) return 'png';

    if (
      buffer.length > 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    ) return 'webp';

    return null;
  }

  // Validate admin content.
  function validate(body) {
    const {
      type,
      slug,
      title,
      data = {},
      published = true,
      sort = 0
    } = body || {};

    if (!TYPES.includes(type)) {
      return { error: 'Unknown content type.' };
    }

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      title.length > 160
    ) {
      return {
        error: 'Add a title of up to 160 characters.'
      };
    }

    if (
      typeof slug !== 'string' ||
      slug.length > 120 ||
      !SLUG.test(slug)
    ) {
      return {
        error: 'The URL name can use lowercase letters, numbers and hyphens.'
      };
    }

    if (type === 'page' && RESERVED.includes(slug)) {
      return {
        error: `"${slug}" is already used by the website.`
      };
    }

    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data) ||
      JSON.stringify(data).length > 60000
    ) {
      return { error: 'Content is too large.' };
    }

    if (
      type === 'service' &&
      !['Technology', 'Marketing'].includes(data.group)
    ) {
      return { error: 'Choose Technology or Marketing.' };
    }

    const required = {
      service: ['summary', 'work', 'measure'],
      industry: ['audience', 'challenge', 'goal', 'care'],
      post: ['excerpt', 'body'],
      project: ['category', 'summary'],
      testimonial: ['quote']
    };

    for (const key of required[type] || []) {
      if (!String(data[key] || '').trim()) {
        return {
          error: `Fill in the "${key}" field.`
        };
      }
    }

    if (
      type === 'service' &&
      !(
        Array.isArray(data.deliverables) &&
        data.deliverables.length &&
        data.deliverables.every((item) => typeof item === 'string')
      )
    ) {
      return {
        error: 'Add at least one deliverable.'
      };
    }

    const bad = Object.entries(data).some(
      ([key, value]) =>
        key !== 'deliverables' &&
        !['string', 'boolean', 'number'].includes(typeof value)
    );

    if (bad) {
      return {
        error: 'Content has an unsupported value.'
      };
    }

    return {
      row: {
        type,
        slug,
        title: title.trim(),
        data,
        published: Boolean(published),
        sort: Number(sort) || 0,
        updated_at: new Date().toISOString()
      }
    };
  }

  export default function adminRouter(db, { uploadDir }) {
    mkdirSync(uploadDir, { recursive: true });

    const r = Router();
    const auth = requireAuth(db);

    // Protect admin requests.
    r.use((req, res, next) => {
      res.set('Cache-Control', 'no-store');

      if (
        req.method !== 'GET' &&
        req.get('X-Requested-With') !== 'techxnom'
      ) {
        return res.status(403).json({
          error: 'Request blocked.'
        });
      }

      next();
    });

    // Admin login.
    r.post(
      '/login',
      rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 8,
        skipSuccessfulRequests: true,
        message: {
          error: 'Too many attempts. Try again in 15 minutes.'
        }
      }),
      async (req, res) => {
        const email = String(
          req.body?.email || ''
        ).trim().toLowerCase();

        const password = String(
          req.body?.password || ''
        ).slice(0, 200);

        const user = await db.collection('users').findOne({
          email
        });

        const ok = checkPassword(
          password,
          user?.password || DUMMY
        );

        if (!user || !ok) {
          return res.status(401).json({
            error: 'Email or password is incorrect.'
          });
        }

        await startSession(db, res, user._id);

        res.json({
          email: user.email
        });
      }
    );

    // All routes below this point require admin authentication.
    r.use(auth);

    // Logout.
    r.post('/logout', async (req, res) => {
      await endSession(db, req, res);
      res.json({ ok: true });
    });

    // Current admin.
    r.get('/me', (req, res) => {
      res.json({
        email: req.user.email
      });
    });

    // Change admin password.
    r.post('/password', async (req, res) => {
      const {
        current = '',
        next = ''
      } = req.body || {};

      const user = await db.collection('users').findOne({
        _id: req.user.id
      });

      if (
        !user ||
        !checkPassword(String(current), user.password)
      ) {
        return res.status(400).json({
          error: 'Current password is incorrect.'
        });
      }

      try {
        await saveAdmin(
          db,
          user.email,
          String(next)
        );
      } catch (error) {
        return res.status(400).json({
          error: error.message
        });
      }

      await startSession(db, res, user._id);

      res.json({ ok: true });
    });

    // Dashboard overview.
    r.get('/overview', async (req, res) => {
      const counts = await db.collection('content')
        .aggregate([
          {
            $group: {
              _id: '$type',
              count: { $sum: 1 }
            }
          }
        ])
        .toArray();

      const newEnquiries = await db.collection('enquiries')
        .countDocuments({ status: 'new' });

      const recent = await db.collection('enquiries')
        .find({})
        .sort({ _id: -1 })
        .limit(5)
        .toArray();

      res.json({
        counts: Object.fromEntries(
          counts.map((item) => [item._id, item.count])
        ),
        newEnquiries,
        recent
      });
    });

    // Get content by type.
    r.get('/content/:type', async (req, res) => {
      if (!TYPES.includes(req.params.type)) {
        return res.status(400).json({
          error: 'Unknown content type.'
        });
      }

      const rows = await db.collection('content')
        .find({ type: req.params.type })
        .sort({ sort: 1, _id: 1 })
        .toArray();

      res.json(rows.map(parseRow));
    });

    // Add content.
    r.post('/content', async (req, res) => {
      const { row, error } = validate(req.body);

      if (error) {
        return res.status(400).json({ error });
      }

      try {
        const id = await nextId(db, 'content');

        await db.collection('content').insertOne({
          _id: id,
          ...row
        });

        res.json({
          ok: true,
          id
        });
      } catch (error) {
        if (error.code === 11000) {
          return res.status(409).json({
            error: 'That URL name is already in use.'
          });
        }

        throw error;
      }
    });

    // Update content.
    r.put('/content/:id', async (req, res) => {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          error: 'Invalid content ID.'
        });
      }

      const { row, error } = validate(req.body);

      if (error) {
        return res.status(400).json({ error });
      }

      try {
        const result = await db.collection('content').updateOne(
          { _id: id },
          { $set: row }
        );

        if (!result.matchedCount) {
          return res.status(404).json({
            error: 'That item no longer exists.'
          });
        }

        res.json({
          ok: true,
          id
        });
      } catch (error) {
        if (error.code === 11000) {
          return res.status(409).json({
            error: 'That URL name is already in use.'
          });
        }

        throw error;
      }
    });

    // Delete content.
    r.delete('/content/:id', async (req, res) => {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          error: 'Invalid content ID.'
        });
      }

      await db.collection('content').deleteOne({
        _id: id
      });

      res.json({ ok: true });
    });

    // Read settings.
    r.get('/settings', async (req, res) => {
      res.json(await getSettings(db));
    });

    // Update settings.
    r.put('/settings', async (req, res) => {
      for (const key of Object.keys(defaultSettings)) {
        if (typeof req.body?.[key] === 'string') {
          const value = req.body[key].slice(0, 1000);

          await db.collection('settings').updateOne(
            { _id: key },
            {
              $set: {
                key,
                value
              }
            },
            { upsert: true }
          );
        }
      }

      res.json({ ok: true });
    });

    // Get enquiries.
    r.get('/enquiries', async (req, res) => {
      const rows = await db.collection('enquiries')
        .find({})
        .sort({ _id: -1 })
        .limit(1000)
        .toArray();

      res.json(rows);
    });

    // Update enquiry status.
    r.patch('/enquiries/:id', async (req, res) => {
      if (!STATUSES.includes(req.body?.status)) {
        return res.status(400).json({
          error: 'Unknown status.'
        });
      }

      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          error: 'Invalid enquiry ID.'
        });
      }

      const result = await db.collection('enquiries').updateOne(
        { _id: id },
        {
          $set: {
            status: req.body.status
          }
        }
      );

      if (!result.matchedCount) {
        return res.status(404).json({
          error: 'Enquiry not found.'
        });
      }

      res.json({ ok: true });
    });

    // Delete enquiry.
    r.delete('/enquiries/:id', async (req, res) => {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
          error: 'Invalid enquiry ID.'
        });
      }

      await db.collection('enquiries').deleteOne({
        _id: id
      });

      res.json({ ok: true });
    });

    // Export enquiries as CSV.
    r.get('/enquiries.csv', async (req, res) => {
      const cell = (value) =>
        `"${String(value ?? '')
          .replace(/^(\s*[=+\-@\t\r])/, "'$1")
          .replace(/"/g, '""')}"`;

      const columns = [
        'created_at',
        'name',
        'email',
        'phone',
        'service',
        'message',
        'status'
      ];

      const rows = await db.collection('enquiries')
        .find({})
        .sort({ _id: -1 })
        .toArray();

      const csv = [
        columns.join(','),
        ...rows.map((row) =>
          columns.map((column) => cell(row[column])).join(',')
        )
      ].join('\r\n');

      res.attachment('enquiries.csv').send(csv);
    });

    // Image upload.
    const upload = multer({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 3 * 1024 * 1024,
        files: 1
      }
    });

    r.get('/uploads', (req, res) => {
      const files = readdirSync(uploadDir)
        .filter((file) => /\.(jpg|png|webp)$/.test(file))
        .map((file) => `/uploads/${file}`);

      res.json(files);
    });

    r.post('/uploads', upload.single('file'), (req, res) => {
      const ext = req.file && imageType(req.file.buffer);

      if (!ext) {
        return res.status(400).json({
          error: 'Upload a JPG, PNG or WebP image.'
        });
      }

      const file =
        `${randomBytes(12).toString('hex')}.${ext}`;

      writeFileSync(
        join(uploadDir, file),
        req.file.buffer
      );

      res.json({
        url: `/uploads/${file}`
      });
    });

    return r;
  }
