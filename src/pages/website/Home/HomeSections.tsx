import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { content } from './content';
import './HomeSections.css';

const Mark = ({ ok }: { ok: boolean }) => (
  <svg className={ok ? 'mark mark--ok' : 'mark'} width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="2.5" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d={ok ? 'm7 12 3 3 7-7' : 'm8 8 8 8M16 8l-8 8'} />
  </svg>
);

const Media = () => (
  <div className="media">
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M14 8.500h2" /></svg>
  </div>
);

const steps = ['Shipment booked', 'Departed port', 'In transit', 'Arriving port'];

export function Tracking() {
  const data = content.tracking;
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [zoom, setZoom] = useState(1);
  const shipment = { number: 'S10001708', status: 'In Transit', origin: 'Shanghai', destination: 'Los Angeles', step: 2 };

  const track = (e: FormEvent) => {
    e.preventDefault();
    const found = code.trim().toUpperCase() === shipment.number;
    setMessage(!code.trim() || found ? '' : 'No shipment found with this number.');
  };

  return (
    <section className="home__section tracking">
      <div>
        <h2>{data.title}</h2>
        <p>{data.text}</p>
        <form onSubmit={track}>
          <label>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter your tracking number" aria-label="Tracking number" />
          </label>
          <button type="submit">Track</button>
        </form>
        <p role="status">{message}</p>
        <ul>{data.points.map((p) => <li key={p}><Mark ok />{p}</li>)}</ul>
      </div>
      <div className="track-card">
        <div className="track-card__top">
          <div>Tracked shipment<strong>{shipment.number}</strong></div>
          <span>• {shipment.status}</span>
        </div>
        <div className="track-card__map">
          <svg viewBox="0 0 400 180" style={{ transform: `scale(${zoom})` }} role="img" aria-label={`Route from ${shipment.origin} to ${shipment.destination}`}>
            <path fill="#d1d5db" d="M0 20 70 8l50 25-10 30-30 10-8 40-25 25-12-40L0 75zM260 25l60-18 80 10v55l-35 20-10 35-30-10-20-45-40-20z" />
            <path fill="none" stroke="#111827" strokeDasharray="4 3" d="M100 80Q190 130 290 90" />
            <path fill="#111827" d="M175 104h34l-5 9h-24zM182 96h18v8h-18zM97 80a5 5 0 1 0 6 0M287 90a5 5 0 1 0 6 0" />
            <text x="80" y="68">{shipment.origin} (Origin)</text>
            <text x="260" y="78">{shipment.destination} (Destination)</text>
          </svg>
          <div className="track-card__zoom">
            <button type="button" aria-label="Zoom in" onClick={() => setZoom(Math.min(zoom + 0.25, 2))}>+</button>
            <button type="button" aria-label="Zoom out" onClick={() => setZoom(Math.max(zoom - 0.25, 1))}>−</button>
            <button type="button" aria-label="Reset view" onClick={() => setZoom(1)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
            </button>
          </div>
        </div>
        <ol>{steps.map((s, i) => <li key={s} className={i < shipment.step ? 'done' : i === shipment.step ? 'now' : ''}>{s}</li>)}</ol>
      </div>
    </section>
  );
}

export function Comparison() {
  const data = content.comparison;
  const [active, setActive] = useState(0);
  const tab = data.tabs[active] ?? data.tabs[0];
  return (
    <section className="home__section compare">
      <span className="green">{data.eyebrow}</span>
      <h2>{data.title}</h2>
      <div className="compare__tabs">
        {data.tabs.map((t, i) => <button type="button" key={t.label} aria-pressed={i === active} onClick={() => setActive(i)}>{t.label}</button>)}
      </div>
      <p>{tab.caption}</p>
      <div className="compare__cards">
        {[tab.before, tab.after].map((list, i) => (
          <div key={i}>
            <h3>{i ? 'With ShipOra' : 'Traditional Approach'}</h3>
            <ul>{list.map((x) => <li key={x}><Mark ok={i === 1} />{x}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="cta">
        <h2>{data.ctaTitle}</h2>
        <p>{data.ctaText}</p>
        <Link to="/quotations/new">{data.ctaButton}</Link>
      </div>
    </section>
  );
}

export function Features() {
  const data = content.features;
  return (
    <div className="grid-bg">
    <section className="home__section features">
      <h2>{data.title}</h2>
      <p className="green">{data.text}</p>
      <div className="features__grid">
        {data.items.map((f) => (
          <article key={f.title}><h3>{f.title}</h3><p>{f.text}</p><Media /></article>
        ))}
      </div>
    </section>
    </div>
  );
}

export function Testimonials() {
  const items = content.testimonials;
  const [index, setIndex] = useState(0);
  const t = items[index % items.length];
  if (!t) return null;
  const move = (d: number) => setIndex((index + d + items.length) % items.length);
  return (
    <section className="home__section customers">
      <span>Our Customers</span>
      <h2>Don’t just take our word for it — see why Shipora trusted by industry-leading brands</h2>
      <div className="customers__body">
        <div>
          <blockquote>{t.quote}</blockquote>
          <strong>{t.brand}</strong>
          <div className="customers__row">
            <div><strong>{t.name}</strong><small>{t.role}</small></div>
            <button type="button" onClick={() => move(-1)} disabled={items.length < 2}>Back</button>
            <button type="button" onClick={() => move(1)} disabled={items.length < 2}>Next</button>
          </div>
        </div>
        <div><Media /><p>image of the brand</p></div>
      </div>
    </section>
  );
}

const social = {
  Email: 'M3 5h18v14H3zM3 7l9 6 9-6',
  Facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  X: 'M4 4l16 16M20 4 4 20',
  Instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  LinkedIn: 'M5 9v11M5 4v1M11 20V9M11 13c2-5 9-5 9 1v6',
};

const Line = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export function Footer() {
  const data = content.footer;
  const column = (title: string, links: string[][]) => (
    <div><h4>{title}</h4>{links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}</div>
  );
  return (
    <footer className="footer">
      <div className="footer__grid">
        <div>
          <h3>Shipora</h3>
          <p>{data.about}</p>
          <div className="footer__social">{Object.entries(social).map(([name, d]) => <span key={name} title={name}><Line d={d} /></span>)}</div>
        </div>
        {column('Quick links', [['Home', '/'], ['Services', '/services'], ['Pricing', '/pricing'], ['Tracking', '/tracking'], ['Quotations', '/quotations']])}
        {column('Services', [['Air Freight', '/services'], ['Sea Freight', '/services'], ['Road Freight', '/services'], ['Pricing', '/pricing']])}
        <div>
          <h4>Contact us</h4>
          <a href={`mailto:${data.email}`}><Line d={social.Email} />{data.email}</a>
          <a href={`tel:${data.phone}`}><Line d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2" />{data.phone}</a>
          <span><Line d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0" />{data.address}</span>
        </div>
      </div>
      <div className="footer__bottom">
        <span>© {new Date().getFullYear()} Shipora. All rights reserved</span>
        <nav><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/cookies">Cookies</Link></nav>
      </div>
    </footer>
  );
}
