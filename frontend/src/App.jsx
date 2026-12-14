import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Header, Footer } from './layout.jsx';
import { views } from './views/index.js';
import { setupMotion, startSmoothScroll, scrollTop, curtainIn, curtainOut } from './motion.js';

const Admin = lazy(() => import('./admin/Admin.jsx'));
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function App({ initial }) {
  const { pathname } = useLocation();
  if (pathname === '/admin' || pathname.startsWith('/admin/'))
    return <Suspense fallback={<p className="admin-loading">Loading…</p>}><Admin /></Suspense>;
  return <Site initial={initial} />;
}

async function load(path) {
  const res = await fetch(`/api/page?path=${encodeURIComponent(path)}`);
  const data = await res.json();
  if (!data.view) throw new Error('Bad response');
  return data;
}

function Site({ initial }) {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [page, setPage] = useState(initial);
  const [failed, setFailed] = useState(false);
  const curtain = useRef(null);
  const main = useRef(null);

  useEffect(() => startSmoothScroll(), []);

  // Page transition: cover, fetch, swap, uncover.
  useEffect(() => {
    if (page?.meta.path === pathname) { curtainOut(curtain.current); return; }
    let stale = false;
    setFailed(false);
    Promise.all([load(pathname), page ? curtainIn(curtain.current) : null])
      .then(([data]) => { if (!stale) setPage(data); })
      .catch(() => { if (!stale) { setFailed(true); curtainOut(curtain.current); } });
    return () => { stale = true; };
  }, [pathname]);

  useIsoLayoutEffect(() => {
    if (!page) return;
    document.title = page.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.meta.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', location.origin + page.meta.path);
    document.querySelector('meta[name="robots"]')?.setAttribute('content', page.meta.noindex ? 'noindex,follow' : 'index,follow');
    scrollTop(hash);
    const cleanup = setupMotion(main.current);
    curtainOut(curtain.current);
    return cleanup;
  }, [page]);

  // Treat plain <a href="/..."> clicks as in-app navigation.
  const onClick = (e) => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = a.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('//') || a.target || a.download || /^\/(uploads|admin|sitemap)/.test(href)) return;
    e.preventDefault();
    const url = new URL(href, location.origin);
    if (url.pathname === pathname) scrollTop(url.hash, true);
    else navigate(url.pathname + url.hash);
  };

  if (failed) return <div className="wrap error-state"><h1>This page could not be loaded</h1><p>Check your connection, then reload.</p><button className="btn" onClick={() => location.reload()}>Reload page</button></div>;
  if (!page) return <p className="admin-loading">Loading…</p>;
  const View = views[page.view] || views.notfound;
  return (
    <div onClick={onClick}>
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); e.stopPropagation(); main.current.focus(); }}>Skip to content</a>
      <Header page={page} />
      <main id="content" ref={main} tabIndex={-1} key={page.meta.path}><View page={page} /></main>
      <Footer page={page} />
      <div className="curtain" ref={curtain} aria-hidden="true"><span>X</span></div>
    </div>
  );
}
