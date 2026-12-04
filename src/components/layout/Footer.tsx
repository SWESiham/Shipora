import './Footer.css';

export const Footer = () => {
  return (
    <footer className="auth-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <img src="/logo.png" alt="Shipora" className="footer-logo-img" />
          <span>Shipora</span>
        </div>

        <ul className="footer-links">
          <li>
            <a href="#product">Product</a>
          </li>
          <li>
            <a href="#pricing">Pricing</a>
          </li>
          <li>
            <a href="#blog">Blog</a>
          </li>
          <li>
            <a href="#about">About</a>
          </li>
          <li>
            <a href="#contact">Contact</a>
          </li>
        </ul>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Shipora. All rights reserved.</span>
        <div className="footer-legal">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <a href="#cookies">Cookies</a>
        </div>
      </div>
    </footer>
  );
};