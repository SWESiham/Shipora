import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../../components/layout/Navbar';
// import ActiveQuotationCard, { type Quotation } from '../../../components/quotations/ActiveQuotationCard';
// import { useAuth } from '../../../context/AuthContext';
import './HomePage.css';
import { content } from './content';
import { Comparison, Features, Footer, Testimonials } from './HomeSections';

// const shanghai = { code: 'CNSH', city: 'Shanghai, China', country: 'CN' };
// const losAngeles = { code: 'USLAX', city: 'Los Angeles, USA', country: 'US' };

// const quotations: Quotation[] = ['Q-240115', 'Q-240116', 'Q-240117'].map((id) => (
//   { id, mode: 'Sea Freight • FCL', origin: shanghai, destination: losAngeles, validUntil: 'Dec 28, 2026', total: 'USD 3,250' }
// ));

const icons: Record<string, string> = {
  air: 'M17.800 19.200 16 11l3.500-3.500C21 6 21.500 4 21 3c-1-.5-3 0-4.500 1.500L13 8 4.800 6.200c-.5-.1-.9.1-1.100.5l-.3.5c-.2.5-.1 1 .3 1.300L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.500 5.300c.3.4.8.5 1.300.3l.5-.2c.4-.3.600-.7.500-1.200z',
  sea: 'M2 21c2 0 2-1 5-1s3 1 5 1 2-1 5-1 3 1 5 1M5 17l-2-5 9-3 9 3-2 5M6 11V6h12v5M10 6V3h4v3M12 9v8',
  road: 'M14 18V6H2v12h3M14 9h4l4 4v5h-3M9 18h6M5 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
};

const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const arrow = 'M5 12h14M12 5l7 7-7 7';

export function HomePage() {
//   const { isAuthenticated } = useAuth();
  const { hero, services } = content;
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackedCode, setTrackedCode] = useState('S10001708');

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingQuery.trim()) {
      setTrackedCode(trackingQuery.trim().toUpperCase());
    }
  };

  return (
    <div className="home">
      <Navbar />
      <main>
        <div className="grid-bg">
          <div className="blur-blob blur-blob--hero" />
          <section className="hero">
            <h1>{hero.title} <span>{hero.highlight}</span></h1>
            <p>{hero.text}</p>
            <Link to="/quotations" className="hero__button">{hero.button}</Link>
            <div className="hero__media">
              <button type="button" className="hero__play" aria-label="Play video">
                <Icon d="m9 7 8 5-8 5z" size={36} />
              </button>
            </div>
          </section>

          {/* {isAuthenticated && (
            <section className="home__section">
              <div className="home__header">
                <h2>Active Quotations</h2>
              </div>
              <div className="home__grid">
                {quotations.map((q) => <ActiveQuotationCard key={q.id} quotation={q} />)}
              </div>
            </section>
          )} */}

          <section className="home__section">
            <div className="home__header">
              <div>
                <h2>{services.title}</h2>
                <p>{services.text}</p>
              </div>
              <Link to="/quotations" className="home__outline">View pricing <Icon d={arrow} /></Link>
            </div>
            <div className="home__grid">
              {services.items.map((s) => (
                <article className="service" key={s.title}>
                  <span className="service__icon"><Icon d={icons[s.mode] ?? icons.sea} size={28} /></span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <Link to="/quotations">View pricing <Icon d={arrow} size={16} /></Link>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section className="tracking-wrap">
          <div className="blur-blob blur-blob--tracking" />
          <div className="tracking-inner">
            <div className="tracking-info">
              <h2>Real-time shipment tracking</h2>
              <p>
                Track your shipment from origin to destination in real time. Stay informed with live status updates at every stage of the journey.
              </p>

              <form className="tracking-form" onSubmit={handleTrack}>
                <div className="tracking-field">
                  <svg className="tracking-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Enter your tracking number"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                  />
                </div>
                <button type="submit" className="tracking-submit">Track</button>
              </form>

              <ul className="tracking-bullets">
                <li>
                  <span className="bullet-check">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>Live status updates across all freight modes</span>
                </li>
                <li>
                  <span className="bullet-check">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>Estimated arrival dates &amp; milestone alerts</span>
                </li>
                <li>
                  <span className="bullet-check">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>Centralized shipment visibility</span>
                </li>
              </ul>
            </div>

            <div className="tracking-card">
              <div className="tracking-card__head">
                <div>
                  <span className="tracking-card__label">Tracked shipment</span>
                  <strong className="tracking-card__id">{trackedCode}</strong>
                </div>
                <span className="tracking-card__status">
                  <span className="status-dot" /> In Transit
                </span>
              </div>

              <div className="tracking-card__map">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/e/ec/World_map_blank_without_borders.svg"
                  alt="World Map"
                  className="tracking-world-bg"
                />

                <span className="map-region-text" style={{ top: '26%', left: '10%' }}>ASIA</span>
                <span className="map-region-text" style={{ top: '22%', left: '61%' }}>NORTH AMERICA</span>
                <span className="map-region-text" style={{ top: '66%', left: '43%' }}>PACIFIC OCEAN</span>

                <svg className="tracking-route-svg" viewBox="0 0 600 240" preserveAspectRatio="none">
                  <path
                    d="M 155 102 Q 285 152 385 112"
                    stroke="#334155"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    fill="none"
                  />
                </svg>

                <div className="map-pin map-pin--origin">
                  <div className="map-pin__teardrop">
                    <span className="map-pin__dot" />
                  </div>
                  <div className="map-pin__box">
                    <strong>Shanghai</strong>
                    <span>(Origin)</span>
                  </div>
                </div>

                <div className="map-vessel">
                  <svg width="38" height="32" viewBox="0 0 36 32" fill="none">
                    <path d="M11 6H14V10H11V6ZM16 4H19V10H16V4Z" fill="#1E293B" />
                    <path d="M8 10H23L25 14H6L8 10Z" fill="#1E293B" />
                    <path d="M3 15H33L29.5 22H6.5L3 15Z" fill="#1E293B" />
                    <rect x="9" y="11.5" width="2" height="1.5" rx="0.4" fill="#FFFFFF" />
                    <rect x="13" y="11.5" width="2" height="1.5" rx="0.4" fill="#FFFFFF" />
                    <rect x="17" y="11.5" width="2" height="1.5" rx="0.4" fill="#FFFFFF" />
                    <path d="M4 25.5C6.5 24 9 27 11.5 25.5C14 24 16.5 27 19 25.5C21.5 24 24 27 26.5 25.5C29 24 31.5 27 33 25.5" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M6 29.5C8.5 28 11 31 13.5 29.5C16 28 18.5 31 21 29.5C23.5 28 26 31 28.5 29.5C30 28.6 31 29.5 31 29.5" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </div>

                <div className="map-pin map-pin--dest">
                  <div className="map-pin__teardrop">
                    <span className="map-pin__dot" />
                  </div>
                  <div className="map-pin__box">
                    <strong>Los Angeles</strong>
                    <span>(Destination)</span>
                  </div>
                </div>

                <div className="map-zoom">
                  <button type="button" aria-label="Zoom in">+</button>
                  <button type="button" aria-label="Zoom out">−</button>
                  <button type="button" aria-label="Center map">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="tracking-card__steps">
                <div className="track-step">
                  <span className="step-done">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>Shipment booked</span>
                </div>
                <div className="track-step">
                  <span className="step-done">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  <span>Departed port</span>
                </div>
                <div className="track-step track-step--active">
                  <span className="step-current" />
                  <span>In transit</span>
                </div>
                <div className="track-step track-step--pending">
                  <span className="step-upcoming" />
                  <span>Arriving port</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="comparison-blob-wrap">
          <div className="blur-blob blur-blob--comparison" />
          <Comparison />
        </div>

        <Features />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
}