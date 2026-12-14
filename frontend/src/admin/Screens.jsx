import { useEffect, useState } from 'react';
import { api } from './api.js';

function useData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const refresh = () => api(path).then(setData).catch((e) => setError(e.message));
  useEffect(() => { refresh(); }, [path]);
  return [data, refresh, error, setData];
}

export function Dashboard() {
  const [d, , error] = useData('overview');
  if (!d) return <p>{error || 'Loading…'}</p>;
  const pages = (d.counts.service || 0) * (d.counts.industry || 0);
  const stats = [['New enquiries', d.newEnquiries], ['Services', d.counts.service || 0], ['Industries', d.counts.industry || 0], ['Generated landing pages (up to)', pages]];
  return (<>
    <h1>Dashboard</h1>
    <div className="stats">{stats.map(([l, v]) => <div key={l}><strong>{v}</strong>{l}</div>)}</div>
    <h2>Latest enquiries</h2>
    {d.recent.length ? <div className="table"><table><tbody>{d.recent.map((e) => <tr key={e.id}><td>{e.name}</td><td>{e.service || 'Not specified'}</td><td>{e.status}</td><td>{e.created_at}</td></tr>)}</tbody></table></div>
      : <p>No enquiries yet. They appear here when someone sends the contact form.</p>}
  </>);
}

export function Enquiries() {
  const [rows, refresh, error] = useData('enquiries');
  const act = async (id, method, body) => { await api(`enquiries/${id}`, { method, body }); refresh(); };
  return (<>
    <div className="head"><h1>Enquiries</h1><a className="btn small" href="/api/admin/enquiries.csv" download>Export CSV</a></div>
    <p role="status">{error}</p>
    {rows && !rows.length && <p>No enquiries yet.</p>}
    {rows?.map((e) => (
      <article className="enquiry" key={e.id}>
        <h2>{e.name}</h2>
        <p><a href={`mailto:${e.email}`}>{e.email}</a> {e.phone}</p>
        <p>{e.service || 'Service not specified'}, received {e.created_at} UTC</p>
        <p className="message">{e.message}</p>
        <div className="row">
          <select aria-label="Status" value={e.status} onChange={(ev) => act(e.id, 'PATCH', { status: ev.target.value })}><option>new</option><option>contacted</option><option>closed</option></select>
          <button className="danger" onClick={() => confirm('Delete this enquiry?') && act(e.id, 'DELETE')}>Delete</button>
        </div>
      </article>
    ))}
  </>);
}

async function upload(file) {
  const form = new FormData();
  form.append('file', file);
  return (await api('uploads', { method: 'POST', form })).url;
}

export function ImageField({ label, value, onChange }) {
  const [error, setError] = useState('');
  return (
    <div className="image-field">
      <label>{label} (address)<input value={value} onChange={(e) => onChange(e.target.value)} /></label>
      <label>Or upload a file<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files[0] && upload(e.target.files[0]).then(onChange).catch((x) => setError(x.message))} /></label>
      {value && <img src={value} alt="" />}
      <p role="alert">{error}</p>
    </div>
  );
}

const labels = { companyName: 'Company name', heroTitle: 'Home headline', heroText: 'Home introduction', heroImage: 'Home image, left', heroImage2: 'Home image, right', aboutImage: 'About image', email: 'Email', phone: 'Phone', address: 'Address', hours: 'Office hours', linkedin: 'LinkedIn URL', instagram: 'Instagram URL', facebook: 'Facebook URL' };

export function Settings() {
  const [data, , error, setData] = useData('settings');
  const [message, setMessage] = useState('');
  if (!data) return <p>{error || 'Loading…'}</p>;
  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));
  const save = (e) => { e.preventDefault(); api('settings', { method: 'PUT', body: data }).then(() => setMessage('Saved')).catch((x) => setMessage(x.message)); };
  return (
    <form className="editor" onSubmit={save}>
      <h1>Settings</h1>
      {Object.entries(labels).map(([k, l]) => /image/i.test(k)
        ? <ImageField key={k} label={l} value={data[k] || ''} onChange={(v) => set(k, v)} />
        : <label key={k}>{l}<input value={data[k] || ''} onChange={(e) => set(k, e.target.value)} /></label>)}
      <button className="btn">Save settings</button>
      <p role="status">{message}</p>
    </form>
  );
}

export function Media() {
  const [files, refresh] = useData('uploads');
  const [message, setMessage] = useState('');
  return (<>
    <h1>Media</h1>
    <p>JPG, PNG or WebP, up to 3 MB. Copy an address into any image field.</p>
    <input type="file" aria-label="Upload image" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files[0] && upload(e.target.files[0]).then(() => { setMessage('Uploaded'); refresh(); }).catch((x) => setMessage(x.message))} />
    <p role="status">{message}</p>
    <div className="media">{files?.map((f) => <figure key={f}><img src={f} alt="" /><figcaption>{f}</figcaption></figure>)}</div>
  </>);
}

export function Account({ user }) {
  const [message, setMessage] = useState('');
  const save = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    api('password', { method: 'POST', body: Object.fromEntries(new FormData(form)) }).then(() => { form.reset(); setMessage('Password changed'); }).catch((x) => setMessage(x.message));
  };
  return (
    <form className="editor" onSubmit={save}>
      <h1>Account</h1><p>Signed in as {user.email}</p>
      <label>Current password<input type="password" name="current" required autoComplete="current-password" /></label>
      <label>New password (12 or more characters)<input type="password" name="next" required minLength={12} autoComplete="new-password" /></label>
      <button className="btn">Change password</button>
      <p role="status">{message}</p>
    </form>
  );
}
