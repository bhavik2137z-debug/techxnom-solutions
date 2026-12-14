// // Turns a URL path into page data + SEO metadata. Used by both the JSON API and server rendering.
// import { list, one, getSettings } from './db.js';

// const brief = (r) => ({ slug: r.slug, title: r.title, ...r.data, body: undefined });
// const lower = (t) => (/^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1));

// /** A landing page = one service applied to one industry. CMS rows of type "landing" override it. */
// export function landing(db, service, industry) {
//   const o = one(db, 'landing', `${service.slug}--${industry.slug}`);
//   if (o && !o.published) return null;
//   const s = service.data, i = industry.data;
//   const defaults = {
//     heading: `${service.title} for ${industry.title}`,
//     description: `${service.title} for ${industry.title.toLowerCase()}: ${lower(s.summary)}`,
//     intro: `Your audience is ${i.audience}. ${i.challenge} Our ${service.title} work is planned around that, with the aim of ${i.goal}.`,
//     extra: '',
//     noindex: false,
//   };
//   const custom = Object.fromEntries(Object.entries(o?.data || {}).filter(([, v]) => v !== '' && v != null));
//   return { ...defaults, ...custom };
// }

// export function allPaths(db) {
//   const services = list(db, 'service'), industries = list(db, 'industry');
//   const paths = ['/', '/about', '/services', '/industries', '/portfolio', '/insights', '/contact', '/privacy'];
//   for (const s of services) paths.push(`/services/${s.slug}`);
//   for (const i of industries) paths.push(`/industries/${i.slug}`);
//   for (const s of services) for (const i of industries) {
//     const l = landing(db, s, i);
//     if (l && !l.noindex) paths.push(`/services/${s.slug}/${i.slug}`);
//   }
//   for (const p of list(db, 'post')) paths.push(`/insights/${p.slug}`);
//   for (const p of list(db, 'page')) if (!p.data.noindex) paths.push(`/${p.slug}`);
//   return paths;
// }

// export function resolvePage(db, path) {
//   const settings = getSettings(db);
//   const name = settings.companyName;
//   const services = list(db, 'service').map(brief);
//   const industries = list(db, 'industry').map(brief);
//   const base = { settings, services, industries };
//   const page = (view, title, description, data = {}, extra = {}) =>
//     ({ status: 200, view, meta: { title: `${title} | ${name}`, description, path, ...extra }, ...base, ...data });
//   const missing = () => ({ ...page('notfound', 'Page not found', 'This page does not exist.', {}, { noindex: true }), status: 404 });
//   const published = (type, slug) => { const r = one(db, type, slug); return r?.published ? r : null; };

//   const parts = path.split('/').filter(Boolean);
//   const [a, b, c] = parts;
//   if (parts.length > 3) return missing();

//   if (!a) return page('home', 'IT and Digital Marketing Company', settings.heroText,
//     { projects: list(db, 'project').map(brief), testimonials: list(db, 'testimonial').map(brief), posts: list(db, 'post').map(brief) });

//   if (a === 'services') {
//     if (!b) return page('services', 'IT and Digital Marketing Services', 'Websites, software, cloud, security, SEO, advertising and content from one team.');
//     const s = published('service', b);
//     if (!s) return missing();
//     if (!c) return page('service', s.title, s.data.summary, { service: brief(s) });
//     const i = published('industry', c);
//     const l = i && landing(db, s, i);
//     if (!l) return missing();
//     return page('landing', l.heading, l.description, { service: brief(s), industry: brief(i), landing: l }, { noindex: l.noindex });
//   }
//   if (a === 'industries' && !c) {
//     if (!b) return page('industries', 'Industries We Serve', 'Technology and marketing shaped to how your sector buys.');
//     const i = published('industry', b);
//     return i ? page('industry', `${i.title} Technology and Marketing`, `${i.data.challenge} See how we help.`, { industry: brief(i) }) : missing();
//   }
//   if (a === 'portfolio' && !b) return page('portfolio', 'Portfolio', 'Selected technology and marketing work.', { projects: list(db, 'project').map(brief) });
//   if (a === 'insights' && !c) {
//     if (!b) return page('insights', 'Insights', 'Practical notes on websites, search and security.', { posts: list(db, 'post').map(brief) });
//     const p = published('post', b);
//     return p ? page('post', p.title, p.data.excerpt, { post: { title: p.title, ...p.data, updated: p.updated_at.slice(0, 10) } }) : missing();
//   }
//   if (!b) {
//     if (a === 'about') return page('about', 'About Us', 'How TECHXNOM SOLUTIONS plans, builds and markets.');
//     if (a === 'contact') return page('contact', 'Contact Us', 'Tell us what you need. We reply with next steps.');
//     if (a === 'privacy') return page('privacy', 'Privacy Notice', 'What we collect through this website and why.');
//     const p = published('page', a);
//     if (p) return page('custom', p.title, p.data.description || p.title, { custom: { title: p.title, ...p.data } }, { noindex: !!p.data.noindex });
//   }
//   return missing();
// }




// Turns a URL path into page data + SEO metadata.
import { list, one, getSettings } from './db.js';

const brief = (r) => ({
  slug: r.slug,
  title: r.title,
  ...(r.data || {}),
  body: undefined,
});

const lower = (t = '') =>
  (/^[A-Z]{2}/.test(t) ? t : t ? t[0].toLowerCase() + t.slice(1) : '');

export async function landing(db, service, industry) {
  const o = await one(db, 'landing', `${service.slug}--${industry.slug}`);
  if (o && !o.published) return null;

  const s = service.data || {};
  const i = industry.data || {};

  const defaults = {
    heading: `${service.title} for ${industry.title}`,
    description: `${service.title} for ${industry.title.toLowerCase()}: ${lower(s.summary)}`,
    intro: `Your audience is ${i.audience || ''}. ${i.challenge || ''} Our ${service.title} work is planned around that, with the aim of ${i.goal || ''}.`,
    extra: '',
    noindex: false,
  };

  const custom = Object.fromEntries(
    Object.entries(o?.data || {}).filter(([, v]) => v !== '' && v != null)
  );

  return { ...defaults, ...custom };
}

export async function allPaths(db) {
  const [services, industries, posts, pages] = await Promise.all([
    list(db, 'service'),
    list(db, 'industry'),
    list(db, 'post'),
    list(db, 'page'),
  ]);

  const paths = [
    '/',
    '/about',
    '/services',
    '/industries',
    '/portfolio',
    '/insights',
    '/contact',
    '/privacy',
  ];

  for (const s of services) paths.push(`/services/${s.slug}`);
  for (const i of industries) paths.push(`/industries/${i.slug}`);

  for (const s of services) {
    for (const i of industries) {
      const l = await landing(db, s, i);
      if (l && !l.noindex) paths.push(`/services/${s.slug}/${i.slug}`);
    }
  }

  for (const p of posts) paths.push(`/insights/${p.slug}`);
  for (const p of pages) {
    if (!p.data?.noindex) paths.push(`/${p.slug}`);
  }

  return paths;
}

export async function resolvePage(db, path) {
  const settings = await getSettings(db);
  const name = settings.companyName || 'TECHXNOM SOLUTIONS';

  const [serviceRows, industryRows] = await Promise.all([
    list(db, 'service'),
    list(db, 'industry'),
  ]);

  const services = serviceRows.map(brief);
  const industries = industryRows.map(brief);
  const base = { settings, services, industries };

  const page = (view, title, description, data = {}, extra = {}) => ({
    status: 200,
    view,
    meta: { title: `${title} | ${name}`, description, path, ...extra },
    ...base,
    ...data,
  });

  const missing = () => ({
    ...page(
      'notfound',
      'Page not found',
      'This page does not exist.',
      {},
      { noindex: true }
    ),
    status: 404,
  });

  const published = async (type, slug) => {
    const r = await one(db, type, slug);
    return r?.published ? r : null;
  };

  const parts = path.split('/').filter(Boolean);
  const [a, b, c] = parts;

  if (parts.length > 3) return missing();

  if (!a) {
    const [projects, testimonials, posts] = await Promise.all([
      list(db, 'project'),
      list(db, 'testimonial'),
      list(db, 'post'),
    ]);

    return page(
      'home',
      'IT and Digital Marketing Company',
      settings.heroText || '',
      {
        projects: projects.map(brief),
        testimonials: testimonials.map(brief),
        posts: posts.map(brief),
      }
    );
  }

  if (a === 'services') {
    if (!b) {
      return page(
        'services',
        'IT and Digital Marketing Services',
        'Websites, software, cloud, security, SEO, advertising and content from one team.'
      );
    }

    const s = await published('service', b);
    if (!s) return missing();

    if (!c) {
      return page('service', s.title, s.data?.summary || '', {
        service: brief(s),
      });
    }

    const i = await published('industry', c);
    const l = i ? await landing(db, s, i) : null;

    if (!l) return missing();

    return page(
      'landing',
      l.heading,
      l.description,
      { service: brief(s), industry: brief(i), landing: l },
      { noindex: l.noindex }
    );
  }

  if (a === 'industries' && !c) {
    if (!b) {
      return page(
        'industries',
        'Industries We Serve',
        'Technology and marketing shaped to how your sector buys.'
      );
    }

    const i = await published('industry', b);

    return i
      ? page(
          'industry',
          `${i.title} Technology and Marketing`,
          `${i.data?.challenge || ''} See how we help.`,
          { industry: brief(i) }
        )
      : missing();
  }

  if (a === 'portfolio' && !b) {
    const projects = await list(db, 'project');
    return page(
      'portfolio',
      'Portfolio',
      'Selected technology and marketing work.',
      { projects: projects.map(brief) }
    );
  }

  if (a === 'insights' && !c) {
    if (!b) {
      const posts = await list(db, 'post');
      return page(
        'insights',
        'Insights',
        'Practical notes on websites, search and security.',
        { posts: posts.map(brief) }
      );
    }

    const p = await published('post', b);

    return p
      ? page('post', p.title, p.data?.excerpt || '', {
          post: {
            title: p.title,
            ...(p.data || {}),
            updated: p.updated_at
              ? String(p.updated_at).slice(0, 10)
              : '',
          },
        })
      : missing();
  }

  if (!b) {
    if (a === 'about') {
      return page(
        'about',
        'About Us',
        'How TECHXNOM SOLUTIONS plans, builds and markets.'
      );
    }

    if (a === 'contact') {
      return page(
        'contact',
        'Contact Us',
        'Tell us what you need. We reply with next steps.'
      );
    }

    if (a === 'privacy') {
      return page(
        'privacy',
        'Privacy Notice',
        'What we collect through this website and why.'
      );
    }

    const p = await published('page', a);

    if (p) {
      return page(
        'custom',
        p.title,
        p.data?.description || p.title,
        { custom: { title: p.title, ...(p.data || {}) } },
        { noindex: !!p.data?.noindex }
      );
    }
  }

  return missing();
}
