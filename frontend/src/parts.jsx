import { useEffect, useRef, useState } from 'react';

/** Image with a drawn fallback, so a missing photo never leaves a broken box. */
export function Photo({ src, alt, className = '', eager }) {
  const [broken, setBroken] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    setBroken(false);
    const el = ref.current;
    if (el?.complete && !el.naturalWidth) setBroken(true);
  }, [src]);
  return (
    <div className={`photo ${className}`}>
      {src && !broken && <img ref={ref} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setBroken(true)} />}
    </div>
  );
}

export const Crumbs = ({ items }) => (
  <nav className="crumbs" aria-label="Breadcrumb"><ol>
    <li><a href="/">Home</a></li>
    {items.map(([label, href]) => <li key={label}>{href ? <a href={href}>{label}</a> : <span aria-current="page">{label}</span>}</li>)}
  </ol></nav>
);

export const PageHead = ({ title, text, crumbs, children }) => (
  <header className="page-head"><div className="wrap">
    <Crumbs items={crumbs} />
    <h1>{title}</h1>
    {text && <p className="lead">{text}</p>}
    {children}
  </div></header>
);

export const ServiceCard = ({ s, href }) => (
  <a className="card" href={href || `/services/${s.slug}`}>
    <h3>{s.title}</h3>
    <p>{s.summary}</p>
    <span className="card-more">View {s.title}</span>
  </a>
);

/** Text with "## " headings and blank-line paragraphs. Rendered as text, never as HTML. */
export const RichText = ({ text = '' }) => text.split(/\n\s*\n/).filter(Boolean).map((block, i) => {
  if (!block.startsWith('## ')) return <p key={i}>{block}</p>;
  const [h, ...rest] = block.split('\n');
  return <section key={i}><h2>{h.slice(3)}</h2>{rest.length > 0 && <p>{rest.join(' ')}</p>}</section>;
});

export const Faq = ({ items }) => (
  <div className="faq">{items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
);

export function ContactForm({ services, preset = '' }) {
  const [state, setState] = useState({ sending: false, error: '', done: false });
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ sending: true, error: '', done: false });
    try {
      const res = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const out = await res.json();
      if (!res.ok) return setState({ sending: false, error: out.error, done: false });
      form.reset();
      setState({ sending: false, error: '', done: true });
    } catch {
      setState({ sending: false, error: 'Your message was not sent. Check your connection and try again.', done: false });
    }
  };
  return (
    <form className="form" onSubmit={submit} method="post" action="/api/enquiries">
      <label>Name<input name="name" required minLength={2} autoComplete="name" /></label>
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Phone (optional)<input name="phone" autoComplete="tel" /></label>
      <label>Service
        <select name="service" defaultValue={preset}>
          <option value="">Not sure yet</option>
          {services.map((s) => <option key={s.slug}>{s.title}</option>)}
        </select>
      </label>
      <label className="full">What do you need?<textarea name="message" rows={5} required minLength={10} /></label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn full" disabled={state.sending}>{state.sending ? 'Sending message' : 'Send message'}</button>
      <p className="full form-status" role="status">{state.error || (state.done ? 'Message sent. We will reply by email.' : '')}</p>
    </form>
  );
}

export const ContactBlock = ({ page, preset, title = 'Tell us what you are working on' }) => (
  <section className="section dark" id="contact"><div className="wrap contact">
    <div>
      <h2>{title}</h2>
      <p>Share the goal, the timeline and what you have today. We reply with questions and suggested next steps.</p>
      <dl>
        <dt>Email</dt><dd><a href={`mailto:${page.settings.email}`}>{page.settings.email}</a></dd>
        <dt>Phone</dt><dd>{page.settings.phone}</dd>
        <dt>Office</dt><dd>{page.settings.address}</dd>
        <dt>Hours</dt><dd>{page.settings.hours}</dd>
      </dl>
    </div>
    <ContactForm services={page.services} preset={preset} />
  </div></section>
);
