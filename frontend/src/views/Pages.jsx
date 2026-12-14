import { useState } from 'react';
import { PageHead, ServiceCard, ContactBlock, ContactForm, RichText, Faq, Photo } from '../parts.jsx';
import { Project } from './Home.jsx';

const low = (t) => (/^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
const Section = ({ children, className = '' }) => <section className={`section ${className}`}><div className="wrap">{children}</div></section>;

export function Services({ page }) {
  return (<>
    <PageHead title="Services" text="Technology to run the business and marketing to grow it. Pick one service or combine several." crumbs={[['Services']]} />
    {['Technology', 'Marketing'].map((g) => (
      <Section key={g} className="tight"><h2>{g}</h2>
        <div className="grid" data-reveal>{page.services.filter((s) => s.group === g).map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
      </Section>
    ))}
    <ContactBlock page={page} />
  </>);
}

export function Service({ page }) {
  const { service: s, industries } = page;
  return (<>
    <PageHead title={s.title} text={s.summary} crumbs={[['Services', '/services'], [s.title]]}><a className="btn" href="#contact">Discuss your project</a></PageHead>
    <Section><div className="split top">
      <div><h2>What is included</h2><ul className="ticks" data-reveal>{(s.deliverables || []).map((d) => <li key={d}>{d}</li>)}</ul></div>
      <div><h2>How we judge results</h2><p>For {s.work}, we agree a starting point first, then report on {s.measure}.</p>
        <p>You receive a written scope before work begins, with what is included, what is not and who does what.</p></div>
    </div></Section>
    <Section className="tight"><h2>{s.title} by industry</h2>
      <ul className="chips" data-reveal>{industries.map((i) => <li key={i.slug}><a href={`/services/${s.slug}/${i.slug}`}>{s.title} for {i.title}</a></li>)}</ul>
    </Section>
    <ContactBlock page={page} preset={s.title} />
  </>);
}

export function Landing({ page }) {
  const { service: s, industry: i, landing: l, services, industries } = page;
  const faq = [
    [`What do you need from us to start ${s.title}?`, `A contact who knows your ${i.title.toLowerCase()} operation, access to your current site and accounts, and agreement on the goal: ${i.goal}.`],
    [`How do you handle sector requirements?`, `We list them at the start. For ${i.title.toLowerCase()} that includes: ${low(i.care)}. Your own advisers should approve regulated wording.`],
    [`How will we know it is working?`, `We record a baseline, then report on ${s.measure}.`],
  ];
  return (<>
    <PageHead title={l.heading} text={l.intro} crumbs={[['Services', '/services'], [s.title, `/services/${s.slug}`], [i.title]]}><a className="btn" href="#contact">Discuss your project</a></PageHead>
    <Section><div className="split top">
      <div><h2>The situation in {i.title.toLowerCase()}</h2><p>{i.challenge}</p><p>We start by mapping how {i.audience} find, compare and contact you, then decide where {s.work} will matter most.</p></div>
      <div><h2>What we deliver</h2><ul className="ticks" data-reveal>{(s.deliverables || []).map((d) => <li key={d}>{d}</li>)}</ul></div>
    </div></Section>
    {l.extra && <Section className="tight"><div className="prose"><RichText text={l.extra} /></div></Section>}
    <Section className="tight"><div className="split top">
      <div><h2>Care points</h2><p>{i.care}.</p><h2>Measures we report</h2><p>Progress toward {i.goal}, alongside {s.measure}.</p></div>
      <div><h2>Questions</h2><Faq items={faq} /></div>
    </div></Section>
    <Section className="tight"><div className="split top">
      <div><h2>Other services for {i.title.toLowerCase()}</h2><ul className="chips">{services.filter((x) => x.group === s.group && x.slug !== s.slug).slice(0, 6).map((x) => <li key={x.slug}><a href={`/services/${x.slug}/${i.slug}`}>{x.title}</a></li>)}</ul></div>
      <div><h2>{s.title} in other sectors</h2><ul className="chips">{industries.filter((x) => x.slug !== i.slug).slice(0, 6).map((x) => <li key={x.slug}><a href={`/services/${s.slug}/${x.slug}`}>{x.title}</a></li>)}</ul></div>
    </div></Section>
    <ContactBlock page={page} preset={s.title} />
  </>);
}

export function Industries({ page }) {
  return (<>
    <PageHead title="Industries" text="Every sector buys differently. Choose yours to see how we approach it." crumbs={[['Industries']]} />
    <Section><div className="grid" data-reveal>{page.industries.map((i) => <a className="card" key={i.slug} href={`/industries/${i.slug}`}><h3>{i.title}</h3><p>{i.challenge}</p><span className="card-more">View {i.title}</span></a>)}</div></Section>
    <ContactBlock page={page} />
  </>);
}

export function Industry({ page }) {
  const { industry: i, services } = page;
  return (<>
    <PageHead title={`Technology and marketing for ${i.title.toLowerCase()}`} text={`${i.challenge} Our aim with you: ${i.goal}.`} crumbs={[['Industries', '/industries'], [i.title]]} />
    <Section><h2>Services for {i.title.toLowerCase()}</h2>
      <div className="grid" data-reveal>{services.map((s) => <ServiceCard key={s.slug} s={s} href={`/services/${s.slug}/${i.slug}`} />)}</div>
    </Section>
    <ContactBlock page={page} />
  </>);
}

export function Portfolio({ page }) {
  const [filter, setFilter] = useState('All');
  const cats = ['All', ...new Set(page.projects.map((p) => p.category))];
  const shown = page.projects.filter((p) => filter === 'All' || p.category === filter);
  return (<>
    <PageHead title="Portfolio" text="Examples of the kind of work we take on." crumbs={[['Portfolio']]}>
      <div className="switch" role="group" aria-label="Filter projects">{cats.map((c) => <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>)}</div>
    </PageHead>
    <Section><div className="work even">{shown.map((p) => <Project key={p.slug} p={p} />)}</div></Section>
    <ContactBlock page={page} />
  </>);
}

export function Insights({ page }) {
  return (<>
    <PageHead title="Insights" text="Practical notes on websites, search and security." crumbs={[['Insights']]} />
    <Section><div className="grid" data-reveal>{page.posts.map((p) => <a className="card" key={p.slug} href={`/insights/${p.slug}`}><h3>{p.title}</h3><p>{p.excerpt}</p><span className="card-more">Read article</span></a>)}</div></Section>
  </>);
}

export function Post({ page }) {
  const p = page.post;
  return (<>
    <PageHead title={p.title} text={p.excerpt} crumbs={[['Insights', '/insights'], [p.title]]} />
    <Section><article className="prose"><RichText text={p.body} /><p className="tag">Updated {p.updated}</p></article></Section>
    <ContactBlock page={page} />
  </>);
}

export function About({ page }) {
  const values = [
    ['Written scope first', 'You know what is included, what it costs and what we need from you.'],
    ['Work you can inspect', 'Progress is shown as working pages and real reports.'],
    ['You own your assets', 'Domains, accounts, content and code are set up in your name where possible.'],
    ['Plain reporting', 'We say what improved, what did not and what we will change.'],
  ];
  return (<>
    <PageHead title="About us" text={`${page.settings.companyName} is an IT and digital marketing company. We build the systems and then help people find them.`} crumbs={[['About']]} />
    <Section><div className="split">
      <Photo src={page.settings.aboutImage} alt="Our team at work" />
      <ul className="values" data-reveal>{values.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
    </div></Section>
    <ContactBlock page={page} />
  </>);
}

export function Contact({ page }) {
  return <><PageHead title="Contact us" text="One short form is enough to begin." crumbs={[['Contact']]} /><ContactBlock page={page} title="Send an enquiry" /></>;
}

export function Privacy({ page }) {
  const { companyName: n, email } = page.settings;
  return (<>
    <PageHead title="Privacy notice" crumbs={[['Privacy']]} />
    <Section><div className="prose">
      <h2>What we collect</h2><p>When you send the enquiry form we store your name, email, optional phone number, chosen service and message.</p>
      <h2>Why</h2><p>{n} uses these details to answer your enquiry. We do not sell them.</p>
      <h2>Cookies and third parties</h2><p>The public website sets no tracking cookies. A sign-in cookie is used only in the staff area. Some photographs are loaded from Unsplash, which receives your IP address when your browser requests them.</p>
      <h2>Your choices</h2><p>Write to {email} to ask for a copy, correction or deletion of your details.</p>
    </div></Section>
  </>);
}

export function Custom({ page }) {
  const c = page.custom;
  return <><PageHead title={c.title} text={c.description} crumbs={[[c.title]]} /><Section><div className="prose"><RichText text={c.body} /></div></Section><ContactBlock page={page} /></>;
}

export function NotFound() {
  return <><PageHead title="Page not found" text="The address may have changed. Start from the home page or browse our services." crumbs={[['Not found']]}><a className="btn" href="/services">Browse services</a></PageHead></>;
}
