const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Safe to place inside a <script> element.
export const safeJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function head(data, siteUrl) {
  const { meta, settings } = data;
  const url = siteUrl + meta.path;
  const crumbs = meta.path.split('/').filter(Boolean);
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: settings.companyName, url: siteUrl }];
  if (crumbs.length) ld.push({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, n) => ({ '@type': 'ListItem', position: n + 1, name: c.replace(/-/g, ' '), item: `${siteUrl}/${crumbs.slice(0, n + 1).join('/')}` })),
  });
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    `<meta name="robots" content="${meta.noindex ? 'noindex,follow' : 'index,follow'}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(meta.title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<script type="application/ld+json">${safeJson(ld)}</script>`,
  ].join('\n    ');
}

export const sitemap = (paths, siteUrl) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `<url><loc>${esc(siteUrl + p)}</loc></url>`).join('\n')}\n</urlset>\n`;
