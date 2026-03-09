import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      {/* Glow line */}
      <div className="footer__glow-line" />

      <div className="container">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__brand">
            <div className="footer__logo">
              <span className="footer__logo-icon">🎆</span>
              <div>
                <span className="footer__logo-text">CRACKERS WORLD</span>
                <p className="footer__tagline">Light Up Every Celebration</p>
              </div>
            </div>
            <p className="footer__desc">
              India's premier destination for premium quality firecrackers and sparklers. 
              Celebrating festivals with safety, joy and brilliance since 2005.
            </p>
            <div className="footer__social">
              <a href="#" className="footer__social-btn" aria-label="Facebook">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="#" className="footer__social-btn" aria-label="Instagram">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              </a>
              {/* <a href="#" className="footer__social-btn" aria-label="YouTube">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon fill="white" points="9.75,15.02 15.5,12 9.75,8.98 9.75,15.02"/></svg>
              </a> */}
              <a href="#" className="footer__social-btn" aria-label="WhatsApp">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.858L.057 23.776l5.987-1.47A11.954 11.954 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.821 9.821 0 0 1-5.001-1.368l-.358-.214-3.714.913.946-3.618-.234-.373A9.818 9.818 0 0 1 2.182 12C2.182 6.575 6.575 2.182 12 2.182S21.818 6.575 21.818 12 17.425 21.818 12 21.818z"/></svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer__col">
            <h4 className="footer__col-title">Quick Links</h4>
            <ul className="footer__links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/products?category=Sparklers">Sparklers</Link></li>
              <li><Link to="/products?category=Ground Chakkar">Ground Chakkar</Link></li>
              <li><Link to="/products?category=Sky Shots">Sky Shots</Link></li>
              <li><Link to="/products?category=Flower Pots">Flower Pots</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="footer__col">
            <h4 className="footer__col-title">Customer Care</h4>
            <ul className="footer__links">
              <li><Link to="/profile?tab=orders">Track Order</Link></li>
              <li><a href="#">Shipping Info</a></li>
              <li><a href="#">Safety Guidelines</a></li>
              <li><a href="#">FAQ</a></li>
              <li><a href="#">Contact Us</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="footer__col">
            <h4 className="footer__col-title">Contact Us</h4>
            <div className="footer__contact">
              <div className="footer__contact-item">
                <svg width="16" height="16" fill="none" stroke="var(--brand-gold)" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.36a16 16 0 0 0 6.29 6.29l.87-.87a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <div>
                  <div style={{fontSize:'12px', color:'var(--brand-muted)'}}>Phone</div>
                  <div>+91 98765 43210</div>
                </div>
              </div>
              <div className="footer__contact-item">
                <svg width="16" height="16" fill="none" stroke="var(--brand-gold)" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <div>
                  <div style={{fontSize:'12px', color:'var(--brand-muted)'}}>Email</div>
                  <div>info@crackersworld.com</div>
                </div>
              </div>
              <div className="footer__contact-item">
                <svg width="16" height="16" fill="none" stroke="var(--brand-gold)" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                <div>
                  <div style={{fontSize:'12px', color:'var(--brand-muted)'}}>Address</div>
                  <div>Sivakasi, Tamil Nadu, India</div>
                </div>
              </div>
              <div className="footer__contact-item">
                <svg width="16" height="16" fill="none" stroke="var(--brand-gold)" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <div>
                  <div style={{fontSize:'12px', color:'var(--brand-muted)'}}>Hours</div>
                  <div>Mon–Sat: 9am – 8pm</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Safety Notice */}
        <div className="footer__safety">
          <span>🔥</span>
          <p><strong>Safety First:</strong> Always read the safety instructions before using firecrackers. Keep away from children. Use in open spaces. Keep water nearby. Follow local laws and regulations.</p>
        </div>

        {/* Bottom */}
        <div className="footer__bottom">
          <p>© 2024 Crackers World. All rights reserved.</p>
          <div className="footer__bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
          {/* <div className="footer__payment-icons">
            <span className="footer__payment-badge">VISA</span>
            <span className="footer__payment-badge">MC</span>
            <span className="footer__payment-badge">UPI</span>
            <span className="footer__payment-badge">NET</span>
          </div> */}
        </div>
      </div>
    </footer>
  );
}
