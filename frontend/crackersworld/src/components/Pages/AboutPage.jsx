import React from 'react';
import { Link } from 'react-router-dom';
import './AboutPage.css';

const STATS = [
  { number: '18+',  label: 'Years of Trust',   icon: '🏆' },
  { number: '10K+', label: 'Happy Customers',   icon: '😊' },
  { number: '500+', label: 'Products',           icon: '🎆' },
  { number: '50+',  label: 'Cities Delivered',   icon: '🚚' },
];

const VALUES = [
  {
    icon: '🏅', title: 'Quality Products', accent: '#e63946',
    desc: "When it comes to Sivakasi Crackers, quality takes precedence over cost. We understand that the value of a product goes beyond its price tag. That's why we meticulously select Crackers with the same care as if we were choosing them for our own family. Our commitment to safety, premium quality, and affordability ensures an exceptional experience that resonates with both adults and children.",
  },
  {
    icon: '🚚', title: 'Delivery', accent: '#2196f3',
    desc: 'Get your Orders Within Two Days. Pick your Orders from nearest Transport Office. Transport Charge to be paid separately while receiving the Goods. We partner with trusted logistics providers across India to ensure your crackers reach you safely, securely and always on time. Visit FAQ section for more details.',
  },
  {
    icon: '🌿', title: 'Eco Friendly', accent: '#4caf50',
    desc: 'Nowadays environment is a primary concern. So our crackers are free of harmful components, like Barium, Aluminum and Chromium that are generally used in firecrackers to get different colours. Instead we use Government guided ECO friendly mixture of chemicals.',
  },
  {
    icon: '💳', title: 'Payment Options', accent: '#ff9800',
    desc: 'Multiple secure payment options available including UPI, Net Banking, Credit/Debit Cards — all secured with 256-bit encryption. Get your Orders processed instantly. Transport Charge to be paid separately while receiving the Goods. Visit FAQ section for more details.',
  },
  {
    icon: '✅', title: 'ISI Certified', accent: '#9c27b0',
    desc: 'All our products carry ISI certification and comply with PESO (Petroleum and Explosives Safety Organisation) guidelines. Every product is hand-selected from certified Sivakasi manufacturers and undergoes strict quality checks before it reaches you.',
  },
  {
    icon: '🔄', title: 'Easy Returns', accent: '#00bcd4',
    desc: "Not satisfied with your purchase? Our hassle-free 7-day return policy ensures you can shop with complete confidence. We stand behind every product we sell. Contact our customer care team and we'll make it right — no questions asked.",
  },
];

const TIMELINE = [
  { year: '2005', event: 'Founded in Sivakasi, Tamil Nadu — the cracker capital of India. Started as a small retail outlet serving local families.' },
  { year: '2010', event: 'Expanded to 10 cities across Tamil Nadu. Crossed the first milestone of 1,000 satisfied customers.' },
  { year: '2015', event: 'Launched online ordering — becoming one of the first e-commerce crackers stores in the region.' },
  { year: '2019', event: 'Received ISI and PESO certification for our entire product line. Introduced eco-friendly cracker range.' },
  { year: '2022', event: 'Crossed 10,000 orders milestone and expanded pan-India delivery to 50+ cities.' },
  { year: '2024', event: 'Launched new website with Stripe payments, Quick Purchase feature and enhanced customer experience.' },
];

const TEAM = [
  { name: 'Rajan Kumar',    role: 'Founder & CEO',      emoji: '👨‍💼', bio: '18 years in the fireworks industry' },
  { name: 'Priya Sundaram', role: 'Head of Operations',  emoji: '👩‍💼', bio: 'Logistics & Supply Chain Expert' },
  { name: 'Arjun Patel',    role: 'Quality Manager',     emoji: '👨‍🔬', bio: 'ISI Certified Quality Inspector' },
  { name: 'Meena Devi',     role: 'Customer Care Head',  emoji: '👩‍💻', bio: '5,000+ happy customers served' },
];

export default function AboutPage() {
  return (
    <div className="abt page-enter" style={{ paddingTop: 'var(--nav-height)' }}>

      {/* ══ HERO ══════════════════════════════════════════ */}
      <section className="abt-hero">
        <div className="abt-hero__glow abt-hero__glow--l" />
        <div className="abt-hero__glow abt-hero__glow--r" />
        <div className="abt-hero__sparks" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className="abt-hero__spark" style={{ '--si': i }} />
          ))}
        </div>
        <div className="container abt-hero__body">
          <span className="abt-eyebrow">Our Story</span>
          <h1 className="abt-hero__title">
            Lighting Up India's<br />
            <span>Celebrations Since 2005</span>
          </h1>
          <p className="abt-hero__sub">
            From a small shop in Sivakasi to India's most trusted online crackers destination —
            we've been spreading joy, colour and light for over 18 years.
          </p>
          <div className="abt-hero__ctas">
            <Link to="/products"       className="abt-btn-primary">🛒 Shop Now</Link>
            <Link to="/quick-purchase" className="abt-btn-ghost">⚡ Quick Purchase</Link>
          </div>
        </div>
      </section>

      {/* ══ STATS ═════════════════════════════════════════ */}
      <section className="abt-stats-bar">
        <div className="container abt-stats-bar__grid">
          {STATS.map((s, i) => (
            <div className="abt-stat" key={i} style={{ '--si': i }}>
              <span className="abt-stat__icon">{s.icon}</span>
              <span className="abt-stat__num">{s.number}</span>
              <span className="abt-stat__lbl">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══ WHO WE ARE ════════════════════════════════════ */}
      <section className="abt-section abt-who">
        <div className="container abt-who__grid">
          <div className="abt-who__text">
            <span className="abt-eyebrow">Who We Are</span>
            <h2 className="abt-h2">India's Premier <span>Online Crackers Store</span></h2>
            <p>Crackers World was born out of a passion for celebrating Indian festivals with the brightest, safest and most vibrant firecrackers. Founded in Sivakasi — the legendary cracker capital of India — we source directly from certified manufacturers to bring you factory-fresh products at unbeatable prices.</p>
            <p>We believe every celebration deserves the very best. Whether it's Diwali, weddings, Pongal or New Year — our curated collection of sparklers, rockets, ground chakkar, flower pots and atom bombs ensures your festivities are truly unforgettable.</p>
            <p>With over 18 years of experience and 10,000+ happy customers across 50+ cities, Crackers World is the name families trust for quality, safety and pure celebration joy.</p>
            <div className="abt-who__badges">
              {['🏅 ISI Certified', '🌿 Eco Friendly', '🔒 PESO Approved', '⭐ 4.8 Rated'].map((b, i) => (
                <span key={i} className="abt-badge">{b}</span>
              ))}
            </div>
          </div>
          <div className="abt-who__visual">
            <div className="abt-who__img-box">
              <img
                src={`${process.env.PUBLIC_URL}/images/about-store.jpg`}
                alt="Crackers World Store"
                className="abt-who__img"
                onError={e => { e.target.style.display = 'none'; }}
              />
              <div className="abt-who__img-fallback">
                <span>🎆</span>
                <p>Crackers World</p>
                <small>Sivakasi, Tamil Nadu</small>
              </div>
            </div>
            <div className="abt-float abt-float--tl"><span>🏆</span> Trusted Since 2005</div>
            <div className="abt-float abt-float--br"><span>📦</span> 500+ Products</div>
          </div>
        </div>
      </section>

      {/* ══ VALUES ════════════════════════════════════════ */}
      <section className="abt-section abt-values">
        <div className="abt-values__strip" />
        <div className="container">
          <div className="abt-section__hdr">
            <span className="abt-eyebrow abt-eyebrow--red">Our Promise</span>
            <h2 className="abt-h2 abt-h2--dark">Why Families <span>Choose Us</span></h2>
            <p className="abt-section__sub">Six pillars that make Crackers World the most trusted name in firecrackers.</p>
          </div>
          <div className="abt-values__grid">
            {VALUES.map((v, i) => (
              <div className="abt-val-card" key={i} style={{ '--acc': v.accent, '--vi': i }}>
                <div className="abt-val-card__ico" style={{ background: `${v.accent}15`, border: `2px solid ${v.accent}33` }}>
                  <span>{v.icon}</span>
                </div>
                <h3 className="abt-val-card__title" style={{ color: v.accent }}>{v.title}</h3>
                <p className="abt-val-card__desc">{v.desc}</p>
                <div className="abt-val-card__bar" style={{ background: v.accent }} />
              </div>
            ))}
          </div>
        </div>
        <div className="abt-values__strip abt-values__strip--bot" />
      </section>

      {/* ══ TIMELINE ══════════════════════════════════════ */}
      {/* <section className="abt-section abt-tl-section">
        <div className="container">
          <div className="abt-section__hdr">
            <span className="abt-eyebrow">Our Journey</span>
            <h2 className="abt-h2">18 Years of <span>Bright Milestones</span></h2>
          </div>
          <div className="abt-tl">
            <div className="abt-tl__spine" />
            {TIMELINE.map((m, i) => (
              <div className={`abt-tl__item ${i % 2 === 0 ? 'abt-tl__item--l' : 'abt-tl__item--r'}`} key={i}>
                <div className="abt-tl__dot">🎆</div>
                <div className="abt-tl__card" style={{ '--ti': i }}>
                  <div className="abt-tl__year">{m.year}</div>
                  <p className="abt-tl__event">{m.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* ══ TEAM ══════════════════════════════════════════ */}
      {/* <section className="abt-section abt-team">
        <div className="container">
          <div className="abt-section__hdr">
            <span className="abt-eyebrow">The People</span>
            <h2 className="abt-h2">Meet Our <span>Team</span></h2>
            <p className="abt-section__sub">The passionate people behind your celebration experience.</p>
          </div>
          <div className="abt-team__grid">
            {TEAM.map((m, i) => (
              <div className="abt-team-card" key={i} style={{ '--ti': i }}>
                <div className="abt-team-card__avatar">{m.emoji}</div>
                <h3 className="abt-team-card__name">{m.name}</h3>
                <div className="abt-team-card__role">{m.role}</div>
                <p className="abt-team-card__bio">{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* ══ CTA ═══════════════════════════════════════════ */}
      <section className="abt-cta">
        <div className="abt-cta__sparks" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="abt-cta__spark" style={{ '--ci': i }} />
          ))}
        </div>
        <div className="container abt-cta__inner">
          <div>
            <h2 className="abt-cta__title">Ready to Light Up Your Celebration?</h2>
            <p className="abt-cta__sub">Browse 500+ premium crackers — ISI certified, eco-friendly, free shipping above ₹500.</p>
          </div>
          <div className="abt-cta__btns">
            <Link to="/products"       className="abt-btn-primary">🛒 Shop All Products</Link>
            <Link to="/quick-purchase" className="abt-btn-ghost">⚡ Quick Purchase</Link>
          </div>
        </div>
      </section>

    </div>
  );
}