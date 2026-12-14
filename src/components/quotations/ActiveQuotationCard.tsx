import { Link } from 'react-router-dom';
import './ActiveQuotationCard.css';

export interface Port {
  code: string;
  city: string;
  country: string;
}

export interface Quotation {
  id: string;
  mode: string;
  origin: Port;
  destination: Port;
  validUntil: string;
  total: string;
}

function Flag({ country }: { country: Port['country'] }) {
  if (country !== 'CN' && country !== 'US') return <span>{country}</span>;
  return country === 'CN' ? (
    <svg width="22" height="15" viewBox="0 0 22 15" aria-label="China">
      <path fill="#de2910" d="M0 0h22v15H0z" />
      <path fill="#ffde00" d="m5 2 1.800 5.500L2 4h6L3.200 7.500z" />
    </svg>
  ) : (
    <svg width="22" height="15" viewBox="0 0 22 15" aria-label="United States">
      <path fill="#fff" d="M0 0h22v15H0z" />
      <path stroke="#b22234" strokeWidth="2" d="M0 1h22M0 5h22M0 9h22M0 13h22" />
      <path fill="#3c3b6e" d="M0 0h10v8H0z" />
    </svg>
  );
}

const Arrow = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export default function ActiveQuotationCard({ quotation }: { quotation: Quotation }) {
  const { id, mode, origin, destination, validUntil, total } = quotation;

  return (
    <article className="quote-card">
      <div className="quote-card__top">
        <div>
          <span className="quote-card__label">Quotation No.</span>
          <strong className="quote-card__id">{id}</strong>
        </div>
        <span className="quote-card__status">• Active</span>
      </div>
      <span className="quote-card__mode">{mode}</span>
      <div className="quote-card__route">
        <div>
          <strong><Flag country={origin.country} />{origin.code}</strong>
          <span>{origin.city}</span>
        </div>
        <div className="quote-card__line"><Arrow /></div>
        <div className="quote-card__destination">
          <strong>{destination.code}<Flag country={destination.country} /></strong>
          <span>{destination.city}</span>
        </div>
      </div>
      <div className="quote-card__meta">
        <div>
          <span className="quote-card__label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 3v4M16 3v4M3 11h18" />
            </svg>
            Valid until
          </span>
          <span>{validUntil}</span>
        </div>
        <div className="quote-card__total">
          <span className="quote-card__label">Total quote</span>
          <strong>{total}</strong>
        </div>
      </div>
      <Link to={`/quotations/${id}`} className="quote-card__button">View details <Arrow /></Link>
    </article>
  );
}
