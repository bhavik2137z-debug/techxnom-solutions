import { useEffect, useState } from 'react';
import { api } from './api.js';
import { Content } from './Content.jsx';
import { Dashboard, Enquiries, Settings, Media, Account } from './Screens.jsx';
import './admin.css';

const tabs = [['', 'Dashboard'], ['enquiries', 'Enquiries'], ['service', 'Services'], ['industry', 'Industries'], ['landing', 'Landing pages'], ['page', 'Pages'], ['post', 'Insights'], ['project', 'Portfolio'], ['testimonial', 'Testimonials'], ['media', 'Media'], ['settings', 'Settings'], ['account', 'Account']];
const screens = { '': Dashboard, enquiries: Enquiries, media: Media, settings: Settings, account: Account };
const current = () => location.hash.slice(1);

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [tab, setTab] = useState(current);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin';
    api('me').then(setUser).catch(() => setUser(null));
    const onHash = () => setTab(current());
    const onOut = () => setUser(null);
    addEventListener('hashchange', onHash);
    addEventListener('admin-signed-out', onOut);
    return () => { removeEventListener('hashchange', onHash); removeEventListener('admin-signed-out', onOut); };
  }, []);

  if (user === undefined) return <p className="admin-loading">Loading…</p>;

  const login = async (e) => {
    e.preventDefault();
    setError('');
    try { setUser(await api('login', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) })); }
    catch (err) { setError(err.message); }
  };

  if (!user) return (
    <main className="login">
      <form onSubmit={login}>
        <h1>Admin sign in</h1>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn">Sign in</button>
        <p role="alert">{error}</p>
        <a href="/">Back to website</a>
      </form>
    </main>
  );

  const Screen = screens[tab];
  return (
    <div className="admin">
      <aside>
        <b>TECHXNOM admin</b>
        <nav>{tabs.map(([k, label]) => <a key={k} href={`#${k}`} aria-current={tab === k ? 'page' : undefined}>{label}</a>)}</nav>
        <a href="/" target="_blank">View website</a>
        <button onClick={() => api('logout', { method: 'POST' }).finally(() => setUser(null))}>Sign out</button>
      </aside>
      <main>{Screen ? <Screen user={user} /> : <Content key={tab} type={tab} />}</main>
    </div>
  );
}
