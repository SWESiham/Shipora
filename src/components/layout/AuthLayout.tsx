import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import './AuthLayout.css';

export const AuthLayout = () => {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-split-container">
        <div className="auth-left-panel">
          <h1 className="brand-title-left">Shipora</h1>

          <h2 className="hero-headline">Ready for Your Biggest Season Yet</h2>
          <p className="hero-paragraph">
            The tools you need to ship faster and deliver with confidence are
            here.
            <br/> Manage your shipments from one place, compare carriers, track
            orders in real time, and keep your operations moving without the
            hassle.
          </p>

          <p className="hero-paragraph">
            Built to save you time and simplify every step of the shipping
            process, our platform helps you stay focused on growing your
            business while we handle the logistics.
          </p>

          <p className="hero-paragraph">
            Whether you&apos;re shipping ten orders or ten thousand, we&apos;re
            here to keep your deliveries running smoothly.
          </p>

          <p className="hero-cta-line">Start shipping smarter today.</p>
        </div>

        <div className="auth-right-panel">
          <Outlet />
        </div>
      </div>

      <Footer />
    </div>
  );
};