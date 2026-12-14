import { useEffect, useState } from 'react';

const Logo = ({ name }) => {
  const [first, ...rest] = name.split(' ');
  return (
    <a href="/" className="logo" aria-label={`${name} home`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18" /><path className="c" d="M21 3L3 21" /></svg>
      <span><b>{first}</b> {rest.join(' ')}</span>
    </a>
  );
};

const links = [['Services', '/services'], ['Industries', '/industries'], ['Portfolio', '/portfolio'], ['Insights', '/insights'], ['About', '/about']];

export function Header({ page }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = page.meta.path;
  useEffect(() => { setOpen(false); setMenu(false); }, [path]);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && (setOpen(false), setMenu(false));
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, []);
  return (
    <header className="site-header">
      <div className="wrap bar">
        <Logo name={page.settings.companyName} />
        <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
          {links.map(([label, href]) => label === 'Services' ? (
            <div className="drop" key={href} onMouseEnter={() => matchMedia('(hover: hover) and (min-width: 960px)').matches && setMenu(true)} onMouseLeave={() => setMenu(false)}>
              <a href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</a>
              <button className="drop-btn" aria-expanded={menu} aria-label="Show all services" onClick={() => setMenu(!menu)}>▾</button>
              {menu && (
                <div className="mega">
                  {['Technology', 'Marketing'].map((g) => (
                    <div key={g}><h2>{g}</h2>
                      <ul>{page.services.filter((s) => s.group === g).map((s) => <li key={s.slug}><a href={`/services/${s.slug}`}>{s.title}</a></li>)}</ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : <a key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</a>)}
          <a className="btn small" href="/contact">Start a project</a>
        </nav>
      </div>
    </header>
  );
}

export function Footer({ page }) {
  const { settings: s, services, industries } = page;
  const social = [['LinkedIn', s.linkedin], ['Instagram', s.instagram], ['Facebook', s.facebook]].filter(([, u]) => /^https:\/\//.test(u));
  return (
    <footer className="site-footer"><div className="wrap">
      <div className="cols">
        <div><Logo name={s.companyName} /><p>IT services and digital marketing from one accountable team.</p></div>
        <div><h2>Technology</h2>{services.filter((x) => x.group === 'Technology').slice(0, 6).map((x) => <a key={x.slug} href={`/services/${x.slug}`}>{x.title}</a>)}</div>
        <div><h2>Marketing</h2>{services.filter((x) => x.group === 'Marketing').slice(0, 6).map((x) => <a key={x.slug} href={`/services/${x.slug}`}>{x.title}</a>)}</div>
        <div><h2>Industries</h2>{industries.slice(0, 6).map((x) => <a key={x.slug} href={`/industries/${x.slug}`}>{x.title}</a>)}</div>
      </div>
      <div className="legal">
        <span>© {new Date().getFullYear()} {s.companyName}</span>
        <a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/sitemap.xml">Sitemap</a>
        {social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}
      </div>
    </div></footer>
  );
}
