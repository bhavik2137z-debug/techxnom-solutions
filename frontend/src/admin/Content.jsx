import { useEffect, useState } from 'react';
import { api } from './api.js';
import { ImageField } from './Screens.jsx';

// [key, label, kind]
export const fields = {
  service: [['group', 'Group', 'group'], ['summary', 'Summary', 'area'], ['work', 'Activity phrase (e.g. "building websites")'], ['deliverables', 'Deliverables, one per line', 'lines'], ['measure', 'What we measure']],
  industry: [['audience', 'Audience'], ['challenge', 'Challenge', 'area'], ['goal', 'Goal'], ['care', 'Care points']],
  landing: [['heading', 'Heading'], ['description', 'Search description', 'area'], ['intro', 'Introduction', 'area'], ['extra', 'Extra content ("## " starts a heading)', 'long'], ['noindex', 'Hide from search engines', 'check']],
  page: [['description', 'Search description', 'area'], ['body', 'Content ("## " starts a heading)', 'long'], ['noindex', 'Hide from search engines', 'check']],
  post: [['excerpt', 'Summary', 'area'], ['body', 'Article ("## " starts a heading)', 'long']],
  project: [['category', 'Category'], ['summary', 'Summary', 'area'], ['image', 'Image', 'image'], ['sample', 'This is a sample project', 'check']],
  testimonial: [['role', 'Role and company'], ['quote', 'Quote (only real, approved words)', 'area'], ['sample', 'Show "Sample testimonial" label', 'check']],
};
const names = { service: 'Services', industry: 'Industries', landing: 'Landing pages', page: 'Pages', post: 'Insights', project: 'Portfolio', testimonial: 'Testimonials' };
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function Content({ type }) {
  const [items, setItems] = useState(null);
  const [edit, setEdit] = useState(null);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [refs, setRefs] = useState(null);

  const refresh = () => api(`content/${type}`).then(setItems).catch((e) => setMessage(e.message));
  useEffect(() => {
    if (!fields[type]) return;
    refresh();
    if (type === 'landing') Promise.all([api('content/service'), api('content/industry')]).then(([s, i]) => setRefs({ s, i }));
  }, [type]);
  if (!fields[type]) return <p>Choose a section from the menu.</p>;

  const blank = () => ({ type, title: '', slug: '', published: true, sort: items?.length || 0, data: type === 'service' ? { group: 'Technology' } : {} });

  const save = async (e) => {
    e.preventDefault();
    const data = { ...edit.data };
    if (data.deliverables) data.deliverables = data.deliverables.map((d) => d.trim()).filter(Boolean);
    try {
      await api(edit.id ? `content/${edit.id}` : 'content', { method: edit.id ? 'PUT' : 'POST', body: { ...edit, data } });
      setEdit(null); setMessage('Saved'); refresh();
    } catch (err) { setMessage(err.message); }
  };
  const remove = async () => {
    if (!confirm(`Delete "${edit.title}"? This cannot be undone.`)) return;
    await api(`content/${edit.id}`, { method: 'DELETE' });
    setEdit(null); setMessage('Deleted'); refresh();
  };

  if (edit) {
    const set = (k, v) => setEdit({ ...edit, [k]: v });
    const setData = (k, v) => setEdit({ ...edit, data: { ...edit.data, [k]: v } });
    const [service = '', industry = ''] = edit.slug.split('--');
    return (
      <form className="editor" onSubmit={save}>
        <h1>{edit.id ? 'Edit' : 'New'} item in {names[type]}</h1>
        {type === 'landing' ? (
          <>
            <p>Overrides one generated page. Empty fields keep the generated text. Untick Published to remove the page.</p>
            {[['Service', refs?.s, service, 0], ['Industry', refs?.i, industry, 1]].map(([label, list, value, n]) => (
              <label key={label}>{label}
                <select required value={value} disabled={!!edit.id} onChange={(e) => {
                  const parts = [service, industry]; parts[n] = e.target.value;
                  const title = parts.map((p, x) => (x ? refs.i : refs.s).find((r) => r.slug === p)?.title).filter(Boolean).join(' for ');
                  setEdit({ ...edit, slug: parts.join('--'), title });
                }}>
                  <option value="">Choose</option>
                  {list?.map((r) => <option key={r.slug} value={r.slug}>{r.title}</option>)}
                </select>
              </label>
            ))}
          </>
        ) : (
          <>
            <label>Title<input required maxLength={160} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value, slug: edit.id ? edit.slug : slugify(e.target.value) })} /></label>
            <label>URL name<input required value={edit.slug} onChange={(e) => set('slug', e.target.value)} /></label>
          </>
        )}
        {fields[type].map(([k, label, kind]) => {
          const v = edit.data[k] ?? '';
          if (kind === 'check') return <label className="check" key={k}><input type="checkbox" checked={!!v} onChange={(e) => setData(k, e.target.checked)} />{label}</label>;
          if (kind === 'image') return <ImageField key={k} label={label} value={v} onChange={(x) => setData(k, x)} />;
          return (
            <label key={k}>{label}
              {kind === 'group' ? <select value={v} onChange={(e) => setData(k, e.target.value)}><option>Technology</option><option>Marketing</option></select>
                : kind === 'lines' ? <textarea rows={5} value={(v || []).join('\n')} onChange={(e) => setData(k, e.target.value.split('\n'))} />
                : kind === 'area' || kind === 'long' ? <textarea rows={kind === 'long' ? 14 : 3} value={v} onChange={(e) => setData(k, e.target.value)} />
                : <input value={v} onChange={(e) => setData(k, e.target.value)} />}
            </label>
          );
        })}
        <label>Display order<input type="number" value={edit.sort} onChange={(e) => set('sort', Number(e.target.value))} /></label>
        <label className="check"><input type="checkbox" checked={edit.published} onChange={(e) => set('published', e.target.checked)} />Published</label>
        <div className="row">
          <button className="btn">Save</button>
          <button type="button" className="btn ghost" onClick={() => { setEdit(null); setMessage(''); }}>Cancel</button>
          {edit.id && <button type="button" className="danger" onClick={remove}>Delete</button>}
        </div>
        <p role="status">{message}</p>
      </form>
    );
  }

  const shown = (items || []).filter((x) => x.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <div className="head"><h1>{names[type]}</h1><button className="btn small" onClick={() => { setEdit(blank()); setMessage(''); }}>{type === 'landing' ? 'Customise a page' : 'Add new'}</button></div>
      {type === 'landing' && <p>Every service and industry pair has a page automatically. Only the ones you customise are listed here.</p>}
      <p role="status">{message}</p>
      <input className="search" placeholder="Search by title" aria-label="Search by title" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="table"><table>
        <thead><tr><th>Title</th><th>Status</th><th>Updated</th><th /></tr></thead>
        <tbody>{shown.map((x) => <tr key={x.id}><td>{x.title}</td><td>{x.published ? 'Published' : 'Hidden'}</td><td>{x.updated_at.slice(0, 10)}</td><td><button onClick={() => { setEdit(x); setMessage(''); }}>Edit</button></td></tr>)}</tbody>
      </table></div>
      {items && !shown.length && <p>Nothing here yet.</p>}
    </>
  );
}
