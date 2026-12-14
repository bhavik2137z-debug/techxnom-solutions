import { useState } from 'react';
import { Photo, ContactBlock, ServiceCard } from '../parts.jsx';

const steps = [
  ['Listen', 'We learn your buyers, your current systems and what success would change.'],
  ['Plan', 'You get a written scope with priorities, timeline, cost and how results will be measured.'],
  ['Design', 'Key screens and messages are reviewed with you before production starts.'],
  ['Build', 'Work arrives in short stages you can open and test.'],
  ['Launch', 'We check speed, tracking, security and redirects, then release.'],
  ['Grow', 'Search, campaigns and fixes continue, reviewed against the agreed measures.'],
];

export default function Home({ page }) {
  const { settings: s, services, industries, projects, testimonials, posts } = page;
  const [group, setGroup] = useState('Technology');
  const shown = services.filter((x) => x.group === group);
  return (
    <>
      <section className="hero"><div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>{s.heroTitle}</h1>
          <p className="lead">{s.heroText}</p>
          <div className="hero-actions">
            <a className="btn" href="/contact">Start a project</a>
            <a className="btn ghost" href="/portfolio">See our work</a>
          </div>
        </div>
        <div className="seam">
          <Photo className="seam-a" src={s.heroImage} alt="Modern office workspace" eager />
          <Photo className="seam-b" src={s.heroImage2} alt="Team planning a project together" eager />
        </div>
      </div></section>

      <section className="rail" aria-labelledby="rail-title">
        <div className="wrap rail-head">
          <h2 id="rail-title">What we do</h2>
          <div className="switch" role="group" aria-label="Service group">
            {['Technology', 'Marketing'].map((g) => (
              <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>
            ))}
          </div>
          <a href="/services">All {services.length} services</a>
        </div>
        {/* Both groups stay in the HTML so search engines see every link. */}
        <div className="rail-track">
          {shown.slice(0, 8).map((x) => <div className="rail-item" key={x.slug}><ServiceCard s={x} /></div>)}
        </div>
      </section>

      <section className="section"><div className="wrap split">
        <Photo src={s.aboutImage} alt="Colleagues reviewing work on a laptop" />
        <div data-reveal>
          <h2>One team, so the website and the marketing agree</h2>
          <p>When separate suppliers build your site and run your campaigns, tracking breaks, pages load slowly and nobody owns the result. We plan both together.</p>
          <p>You get a named contact, a written scope and reports that connect work to enquiries.</p>
          <a className="btn ghost" href="/about">How we work</a>
        </div>
      </div></section>

      <section className="section slate"><div className="wrap">
        <h2>Portfolio</h2>
        <div className="work" data-reveal>
          {projects.slice(0, 5).map((p) => <Project key={p.slug} p={p} />)}
        </div>
        <p><a className="btn light" href="/portfolio">View all work</a></p>
      </div></section>

      <section className="rail process" aria-labelledby="process-title">
        <div className="wrap rail-head"><h2 id="process-title">How a project runs</h2></div>
        <ol className="rail-track">
          {steps.map(([t, d], i) => <li className="rail-item step" key={t}><span>{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </section>

      {testimonials.length > 0 && (
        <section className="section"><div className="wrap">
          <h2>What clients say</h2>
          <div className="quotes" data-reveal>
            {testimonials.slice(0, 3).map((t) => (
              <figure key={t.slug}>
                {t.sample && <p className="sample">Sample testimonial</p>}
                <blockquote>{t.quote}</blockquote>
                <figcaption><b>{t.title}</b><br />{t.role}</figcaption>
              </figure>
            ))}
          </div>
        </div></section>
      )}

      <section className="section tight"><div className="wrap">
        <h2>Industries</h2>
        <ul className="chips" data-reveal>{industries.map((i) => <li key={i.slug}><a href={`/industries/${i.slug}`}>{i.title}</a></li>)}</ul>
        {posts.length > 0 && <>
          <h2 className="gap">Recent insights</h2>
          <div className="grid" data-reveal>{posts.slice(0, 3).map((p) => <a className="card" key={p.slug} href={`/insights/${p.slug}`}><h3>{p.title}</h3><p>{p.excerpt}</p><span className="card-more">Read article</span></a>)}</div>
        </>}
      </div></section>

      <ContactBlock page={page} />
    </>
  );
}

export const Project = ({ p }) => (
  <article className="project">
    <Photo src={p.image} alt="" />
    <div><h3>{p.title}</h3><p>{p.summary}</p><p className="tag">{p.category}</p></div>
  </article>
);
