// import express from 'express';
// import helmet from 'helmet';
// import compression from 'compression';
// import cookieParser from 'cookie-parser';
// import rateLimit from 'express-rate-limit';
// import { readFileSync, existsSync } from 'node:fs';
// import { join, dirname } from 'node:path';
// import { fileURLToPath, pathToFileURL } from 'node:url';
// import adminRouter from './admin.js';
// import { resolvePage, allPaths } from './pages.js';
// import { head, safeJson, sitemap } from './seo.js';

// const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// const front = join(root, '..', 'frontend');

// export async function createApp(db, { uploadDir = join(root, 'uploads'), siteUrl = 'http://localhost:4000' } = {}) {
//   const app = express();
//   const https = process.env.HTTPS === '1';
//   if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
//   app.use(helmet({
//     contentSecurityPolicy: { directives: {
//       defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"],
//       imgSrc: ["'self'", 'data:', 'https://images.unsplash.com'], connectSrc: ["'self'"],
//       upgradeInsecureRequests: https ? [] : null,
//     } },
//     strictTransportSecurity: https,
//   }));
//   app.use(compression());
//   app.use(express.json({ limit: '100kb' }));
//   app.use(cookieParser());

//   app.get('/api/page', (req, res) => {
//     const path = String(req.query.path || '/').slice(0, 300);
//     const data = resolvePage(db, path);
//     res.status(data.status).json(data);
//   });

//   app.post('/api/enquiries', rateLimit({ windowMs: 60 * 60e3, limit: 10, message: { error: 'Too many messages from this connection. Try again later.' } }), (req, res) => {
//     const f = (k, max) => String(req.body?.[k] ?? '').trim().slice(0, max);
//     if (f('website', 100)) return res.json({ ok: true }); // hidden field only bots fill in
//     const name = f('name', 100), email = f('email', 160), message = f('message', 3000);
//     if (name.length < 2) return res.status(400).json({ error: 'Enter your name.' });
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
//     if (message.length < 10) return res.status(400).json({ error: 'Tell us a little more (at least 10 characters).' });
//     db.prepare('INSERT INTO enquiries (name,email,phone,service,message) VALUES (?,?,?,?,?)').run(name, email, f('phone', 40), f('service', 120), message);
//     res.json({ ok: true });
//   });

//   app.use('/api/admin', adminRouter(db, { uploadDir }));
//   app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

//   app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(sitemap(allPaths(db), siteUrl)));
//   app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`));
//   app.use('/uploads', express.static(uploadDir, { fallthrough: false, maxAge: '7d' }));

//   const template = join(front, 'dist', 'index.html');
//   const entry = join(front, 'dist-ssr', 'entry-server.js');
//   if (existsSync(template) && existsSync(entry)) {
//     const html = readFileSync(template, 'utf8');
//     const { render } = await import(pathToFileURL(entry).href);
//     app.use('/assets', express.static(join(front, 'dist', 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
//     app.use(express.static(join(front, 'dist'), { index: false }));
//     app.use((req, res, next) => {
//       if (req.method !== 'GET' && req.method !== 'HEAD') return next();
//       const path = req.path.length > 1 ? req.path.replace(/\/+$/, '') : '/';
//       if (path !== req.path) return res.redirect(301, path + req.url.slice(req.path.length));
//       const isAdmin = path === '/admin' || path.startsWith('/admin/');
//       const data = isAdmin ? null : resolvePage(db, path);
//       const headHtml = isAdmin ? '<title>Admin</title><meta name="robots" content="noindex,nofollow">' : head(data, siteUrl);
//       const body = isAdmin ? '' : render(path, data);
//       const state = data ? `<script type="application/json" id="page-data">${safeJson(data)}</script>` : '';
//       res.status(data?.status || 200).type('html').send(html
//         .replace('<!--head-->', () => headHtml)
//         .replace('<!--app-->', () => body)
//         .replace('<!--data-->', () => state));
//     });
//   } else {
//     app.get('/', (req, res) => res.type('text').send('API is running. Run "npm run build" in the project root to serve the website.'));
//   }

//   app.use((err, req, res, next) => {
//     const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || 500;
//     if (status >= 500) console.error(err);
//     res.status(status).json({ error: status === 413 ? 'That file is too large (3 MB maximum).' : status >= 500 ? 'Something went wrong on the server.' : 'The request could not be processed.' });
//   });
//   return app;
// }





import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import adminRouter from './admin.js';
import { resolvePage, allPaths } from './pages.js';
import { head, safeJson, sitemap } from './seo.js';
import { nextId } from './db.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const front = join(root, '..', 'frontend');

export async function createApp(
  db,
  {
    uploadDir = join(root, 'uploads'),
    siteUrl = 'http://localhost:4000',
  } = {}
) {
  const app = express();
  const https = process.env.HTTPS === '1';

  if (process.env.TRUST_PROXY === '1') {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https://images.unsplash.com'],
          connectSrc: ["'self'"],
          upgradeInsecureRequests: https ? [] : null,
        },
      },
      strictTransportSecurity: https,
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  // Page data API - MongoDB
  app.get('/api/page', async (req, res) => {
    const path = String(req.query.path || '/').slice(0, 300);
    const data = await resolvePage(db, path);
    res.status(data.status).json(data);
  });

  // Contact form - saves directly to MongoDB Atlas
  app.post(
    '/api/enquiries',
    rateLimit({
      windowMs: 60 * 60 * 1000,
      limit: 10,
      message: {
        error: 'Too many messages from this connection. Try again later.',
      },
    }),
    async (req, res) => {
      const f = (key, max) =>
        String(req.body?.[key] ?? '').trim().slice(0, max);

      // Hidden honeypot field: ignore bot submissions.
      if (f('website', 100)) {
        return res.json({ ok: true });
      }

      const name = f('name', 100);
      const email = f('email', 160);
      const phone = f('phone', 40);
      const service = f('service', 120);
      const message = f('message', 3000);

      if (name.length < 2) {
        return res.status(400).json({ error: 'Enter your name.' });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
          error: 'Enter a valid email address.',
        });
      }

      if (message.length < 10) {
        return res.status(400).json({
          error: 'Tell us a little more (at least 10 characters).',
        });
      }

      const id = await nextId(db, 'enquiries');

      await db.collection('enquiries').insertOne({
        _id: id,
        name,
        email,
        phone,
        service,
        message,
        status: 'new',
        created_at: new Date().toISOString(),
      });

      return res.json({ ok: true });
    }
  );

  app.use('/api/admin', adminRouter(db, { uploadDir }));

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // Sitemap - async MongoDB page list
  app.get('/sitemap.xml', async (req, res) => {
    const paths = await allPaths(db);
    res.type('application/xml').send(sitemap(paths, siteUrl));
  });

  app.get('/robots.txt', (req, res) =>
    res
      .type('text/plain')
      .send(
        `User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${siteUrl}/sitemap.xml\n`
      )
  );

  app.use(
    '/uploads',
    express.static(uploadDir, {
      fallthrough: false,
      maxAge: '7d',
    })
  );

  const template = join(front, 'dist', 'index.html');
  const entry = join(front, 'dist-ssr', 'entry-server.js');

  if (existsSync(template) && existsSync(entry)) {
    const html = readFileSync(template, 'utf8');
    const { render } = await import(pathToFileURL(entry).href);

    app.use(
      '/assets',
      express.static(join(front, 'dist', 'assets'), {
        immutable: true,
        maxAge: '1y',
        fallthrough: false,
      })
    );

    app.use(express.static(join(front, 'dist'), { index: false }));

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }

      const path = req.path.length > 1
        ? req.path.replace(/\/+$/, '')
        : '/';

      if (path !== req.path) {
        return res.redirect(
          301,
          path + req.url.slice(req.path.length)
        );
      }

      const isAdmin = path === '/admin' || path.startsWith('/admin/');
      const data = isAdmin ? null : await resolvePage(db, path);

      const headHtml = isAdmin
        ? '<title>Admin</title><meta name="robots" content="noindex,nofollow">'
        : head(data, siteUrl);

      const body = isAdmin ? '' : render(path, data);

      const state = data
        ? `<script type="application/json" id="page-data">${safeJson(data)}</script>`
        : '';

      return res
        .status(data?.status || 200)
        .type('html')
        .send(
          html
            .replace('<!--head-->', () => headHtml)
            .replace('<!--app-->', () => body)
            .replace('<!--data-->', () => state)
        );
    });
  } else {
    app.get('/', (req, res) => {
      res
        .type('text')
        .send(
          'API is running. Run "npm run build" in the project root to serve the website.'
        );
    });
  }

  app.use((err, req, res, next) => {
    const status =
      err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || 500;

    if (status >= 500) {
      console.error(err);
    }

    res.status(status).json({
      error:
        status === 413
          ? 'That file is too large (3 MB maximum).'
          : status >= 500
            ? 'Something went wrong on the server.'
            : 'The request could not be processed.',
    });
  });

  return app;
}

