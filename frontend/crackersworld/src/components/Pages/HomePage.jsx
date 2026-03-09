import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../../services/api';
import ProductCard from '../Product/ProductCard';
import './HomePage.css';

// ── For family pack: put your images in public/images/ folder
// e.g. public/images/pack1.jpg, pack2.jpg, pack3.jpg, pack4.jpg
// If no image, a gradient background shows automatically
const FAMILY_PACKS = [
  { label: 'Up to 50% Sale off', name: 'Gift Box', price: '₹20000', color: 'linear-gradient(145deg,#4a0080,#7c3f9e)', img: `${process.env.PUBLIC_URL}/images/pack1.jpg` },
  { label: 'Up to 50% Sale off', name: 'Gift Box', price: '₹15000', color: 'linear-gradient(145deg,#8b0000,#c0392b)', img: `${process.env.PUBLIC_URL}/images/pack2.jpg` },
  { label: 'Up to 50% Sale off', name: 'Gift Box', price: '₹10000', color: 'linear-gradient(145deg,#1b5e20,#2e7d32)', img: `${process.env.PUBLIC_URL}/images/pack3.jpg` },
  { label: 'Up to 50% Sale off', name: 'Gift Box', price: '₹5000',  color: 'linear-gradient(145deg,#bf360c,#e65100)', img: `${process.env.PUBLIC_URL}/images/pack4.jpg` },
];

const PACK_FALLBACK_EMOJIS = ['🎆', '🎇', '✨', '🧨'];

const SERVICES = [
  { icon: '🚚', title: 'Quick Delivery', desc: 'Delivery at your convenience' },
  { icon: '📞', title: '24/7 Help Center', desc: 'We are always here to help you' },
  { icon: '📍', title: 'Our Address', desc: 'Sivakasi, Tamil Nadu, India' },
];

const TESTIMONIALS = [
  { name: 'Palani Kumar', text: 'I got extra discount and happy to shop many products. Best website for crackers shopping!', rating: 5, source: 'Google Ratings' },
  { name: 'Ravi Shankar',  text: 'Amazing quality crackers at best prices. Super fast delivery and well packed. Will order again!', rating: 5, source: 'Google Ratings' },
  { name: 'Meena Devi',    text: 'Loved the gift boxes! Perfect for Diwali. Great customer service and genuine Sivakasi crackers.', rating: 5, source: 'Google Ratings' },
];

// ── Fireworks ────────────────────────────────────────────
const FW_COLORS = ['#ffd700','#ff6b35','#e63946','#ff4757','#2ed573','#1e90ff','#a29bfe','#fd79a8','#fdcb6e','#00cec9','#74b9ff','#55efc4','#ffeaa7','#ff6348'];

function drawStar(ctx, x, y, r, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(Math.cos(((18+i*72)*Math.PI)/180)*r,-Math.sin(((18+i*72)*Math.PI)/180)*r);
    ctx.lineTo(Math.cos(((54+i*72)*Math.PI)/180)*(r/2.5),-Math.sin(((54+i*72)*Math.PI)/180)*(r/2.5));
  }
  ctx.closePath(); ctx.fillStyle=color; ctx.fill(); ctx.restore();
}

function useFireworks(canvasRef) {
  const rafRef=useRef(null), stateRef=useRef({particles:[],rockets:[],lastLaunch:0});
  const rnd=(a,b)=>Math.random()*(b-a)+a;
  const explode=useCallback((x,y)=>{
    const st=stateRef.current, n=Math.floor(rnd(70,110));
    for(let i=0;i<n;i++){const angle=(Math.PI*2/n)*i+rnd(-.15,.15),speed=rnd(1.8,5.5);st.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,alpha:1,decay:rnd(.012,.022),size:rnd(2,5.5),color:FW_COLORS[Math.floor(rnd(0,FW_COLORS.length))],gravity:.055,trail:[],isStar:Math.random()>.55});}
    for(let i=0;i<16;i++){const angle=(Math.PI*2/16)*i;st.particles.push({x,y,vx:Math.cos(angle)*rnd(4,7),vy:Math.sin(angle)*rnd(4,7),alpha:1,decay:.018,size:rnd(3,6),color:'#fff',gravity:.04,trail:[],isStar:true});}
  },[]);
  const launchRocket=useCallback((canvas)=>{stateRef.current.rockets.push({x:rnd(canvas.width*.08,canvas.width*.92),y:canvas.height,vy:rnd(-13,-17),vx:rnd(-1.2,1.2),targetY:rnd(canvas.height*.08,canvas.height*.42),color:FW_COLORS[Math.floor(rnd(0,FW_COLORS.length))],trail:[]});},[]);
  useEffect(()=>{
    const canvas=canvasRef.current; if(!canvas) return;
    const ctx=canvas.getContext('2d');
    const resize=()=>{canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight;};
    resize(); const ro=new ResizeObserver(resize); ro.observe(canvas);
    const tick=(ts)=>{
      rafRef.current=requestAnimationFrame(tick);
      const st=stateRef.current;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      if(ts-st.lastLaunch>rnd(500,1300)){launchRocket(canvas);if(Math.random()>.55)launchRocket(canvas);st.lastLaunch=ts;}
      st.rockets=st.rockets.filter(r=>{
        r.trail.push({x:r.x,y:r.y});if(r.trail.length>12)r.trail.shift();
        r.x+=r.vx;r.y+=r.vy;r.vy+=.22;
        r.trail.forEach((pt,i)=>{ctx.beginPath();ctx.arc(pt.x,pt.y,2,0,Math.PI*2);ctx.fillStyle=r.color;ctx.globalAlpha=(i/r.trail.length)*.9;ctx.fill();ctx.globalAlpha=1;});
        ctx.beginPath();ctx.arc(r.x,r.y,3.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
        if(r.y<=r.targetY){explode(r.x,r.y);return false;}return true;
      });
      st.particles=st.particles.filter(p=>{
        p.trail.push({x:p.x,y:p.y});if(p.trail.length>7)p.trail.shift();
        p.x+=p.vx;p.y+=p.vy;p.vy+=p.gravity;p.vx*=.985;p.alpha-=p.decay;
        if(p.alpha<=0)return false;
        for(let i=0;i<p.trail.length-1;i++){ctx.beginPath();ctx.moveTo(p.trail[i].x,p.trail[i].y);ctx.lineTo(p.trail[i+1].x,p.trail[i+1].y);ctx.strokeStyle=p.color;ctx.globalAlpha=(i/p.trail.length)*p.alpha*.4;ctx.lineWidth=p.size*.45;ctx.stroke();ctx.globalAlpha=1;}
        if(p.isStar)drawStar(ctx,p.x,p.y,p.size*1.3,p.color,p.alpha);
        else{ctx.beginPath();ctx.arc(p.x,p.y,p.size*.55,0,Math.PI*2);ctx.fillStyle=p.color;ctx.globalAlpha=p.alpha;ctx.fill();ctx.globalAlpha=1;}
        return true;
      });
    };
    rafRef.current=requestAnimationFrame(tick);
    return()=>{cancelAnimationFrame(rafRef.current);ro.disconnect();};
  },[explode,launchRocket]);
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [timeLeft, setTimeLeft] = useState({ h: 10, m: 23, s: 10 });
  const [packImgErrors, setPackImgErrors] = useState({});
  const canvasRef = useRef(null);
  useFireworks(canvasRef);

  useEffect(() => {
    productAPI.getFeatured()
      .then(r => setFeatured(r.data.data?.slice(0, 8) || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft(p => {
        let {h,m,s}=p; s--; if(s<0){s=59;m--;} if(m<0){m=59;h--;} if(h<0){h=23;m=59;s=59;}
        return {h,m,s};
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const pad = n => String(n).padStart(2,'0');

  return (
    <div className="hp">

      {/* HERO */}
      <section className="hero" ref={el=>{
        if(el){const img=new Image();img.onload=()=>{el.style.backgroundImage=`url('${process.env.PUBLIC_URL}/images/bc-1.jpg')`;el.style.backgroundSize='cover';el.style.backgroundPosition='center';};img.src=`${process.env.PUBLIC_URL}/images/bc-1.jpg`;}
      }}>
        <canvas ref={canvasRef} className="hero__canvas"/>
        <div className="hero__overlay"/>
        <div className="container hero__content">
          <div className="hero__badge"><span className="hero__badge-pulse"/>🎆 Festival Season Sale — Up to 40% Off</div>
          <h1 className="hero__title">Light Up Your<br/><span className="hero__title-accent">Celebrations</span><br/>With Joy</h1>
          <p className="hero__subtitle">India's most trusted online crackers store. Premium quality, ISI certified, delivered safely to your doorstep.</p>
          <div className="hero__actions">
            <Link to="/products" className="hero__btn-primary">🛒 Shop Now</Link>
            <Link to="/products?category=Sparklers" className="hero__btn-ghost">✨ View Sparklers</Link>
          </div>
          <div className="hero__stats">
            {[['10K+','Happy Customers'],['500+','Products'],['18+','Years Trust']].map(([n,l],i)=>(
              <React.Fragment key={i}>{i>0&&<div className="hero__stat-sep"/>}<div className="hero__stat"><span className="hero__stat-num">{n}</span><span className="hero__stat-lbl">{l}</span></div></React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* FAMILY PACKS */}
      <section className="hp__section hp__section--light">
        <div className="hp__container">
          <div className="hp__section-header">
            <div>
              <span className="hp__eyebrow">Exclusive Bundles</span>
              <h2 className="hp__section-title hp__section-title--dark">TOP SELLING <span>FAMILY PACK</span></h2>
            </div>
            <Link to="/products" className="hp__view-all-link">View All →</Link>
          </div>
          <div className="hp__packs">
            {FAMILY_PACKS.map((pack, i) => (
              <Link key={i} to="/products" className="hp__pack-card">
                <div className="hp__pack-img-wrap" style={{background: packImgErrors[i] ? pack.color : '#222'}}>
                  {!packImgErrors[i] ? (
                    <img
                      src={pack.img}
                      alt={pack.name}
                      onError={() => setPackImgErrors(prev => ({...prev, [i]: true}))}
                    />
                  ) : (
                    <div className="hp__pack-fallback" style={{background: pack.color}}>
                      <span>{PACK_FALLBACK_EMOJIS[i]}</span>
                    </div>
                  )}
                  <div className="hp__pack-overlay"/>
                  {/* <div className="hp__pack-price-tag">{pack.price}</div> */}
                </div>
                <div className="hp__pack-body" style={{background: pack.color}}>
                  <div className="hp__pack-badge">{pack.label}</div>
                  <div className="hp__pack-name">{pack.name}</div>
                  <button className="hp__pack-btn">Shop Now →</button>
                </div>
              </Link>
            ))}
          </div>

          {/* HOW TO ADD IMAGES — remove this comment block in production
          <div className="hp__pack-instructions">
            <span>📁</span>
            <span>To show real images: add <strong>pack1.jpg, pack2.jpg, pack3.jpg, pack4.jpg</strong> into your <strong>public/images/</strong> folder. Gradient shows until images are added.</span>
          </div> */}
        </div>
      </section>

      {/* DEAL BANNER */}
      {/* <section className="hp__deal-banner">
        <div className="hp__deal-left">
          <div className="hp__deal-tag">DEALS OF THE DAY</div>
          <h2 className="hp__deal-title">The Best Cracker<br/>For Your Diwali!</h2>
          <p className="hp__deal-desc">Find all the great deals for you.<br/>50% off on all Diwali crackers!</p>
          <div className="hp__countdown">
            <span>Hurry Up! Offer ends in:</span>
            <div className="hp__countdown-boxes">
              <div className="hp__countdown-box"><strong>{pad(timeLeft.h)}</strong><small>Hours</small></div>
              <div className="hp__countdown-sep">:</div>
              <div className="hp__countdown-box"><strong>{pad(timeLeft.m)}</strong><small>Mins</small></div>
              <div className="hp__countdown-sep">:</div>
              <div className="hp__countdown-box"><strong>{pad(timeLeft.s)}</strong><small>Secs</small></div>
            </div>
          </div>
          <Link to="/products" className="hp__deal-btn">Learn More →</Link>
        </div>
        <div className="hp__deal-right">
          <div className="hp__deal-sale-badge"><div className="hp__deal-pct">50%<br/><small>OFF</small></div></div>
          <div className="hp__deal-title-big"><span>BIG SALE</span><strong>DIWALI<br/>SALE</strong></div>
          <div className="hp__deal-crackers">🎆🎇🧨✨💥</div>
        </div>
      </section> */}

      {/* FEATURED PRODUCTS */}
      <section className="hp__section hp__section--white">
        <div className="hp__container">
          <div className="hp__section-header">
            <div>
              <span className="hp__eyebrow">Handpicked for You</span>
              <h2 className="hp__section-title hp__section-title--dark">Featured <span>Products</span></h2>
            </div>
            <Link to="/products" className="hp__view-all-link">View All →</Link>
          </div>
          {loading ? (
            <div className="hp__featured-grid">
              {[...Array(8)].map((_,i) => <div key={i} className="hp__prod-skeleton"/>)}
            </div>
          ) : featured.length > 0 ? (
            <div className="hp__featured-grid">
              {featured.map(p => <ProductCard key={p.id} product={p}/>)}
            </div>
          ) : (
            <div className="hp__featured-empty">
              <span>🎆</span>
              <p>No featured products yet. <Link to="/products">Browse all products →</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* PROMOS */}
      <section className="hp__section hp__section--light">
        <div className="hp__container">
          <div className="hp__promos">
            <div className="hp__promo hp__promo--diwali">
              <div className="hp__promo-emoji">🪔✨🎆</div>
              <div className="hp__promo-text">
                <p>As per the Supreme Court order, online sale of crackers are strictly prohibited in certain areas.</p>
                <small>No courier in Chennai, Andhra Pradesh, Telangana, Hyderabad, Rajasthan, Haryana, Punjab and other restricted areas.</small>
              </div>
            </div>
            <div className="hp__promo hp__promo--sale">
              <div className="hp__promo-sale-circle">50%<br/><small>OFF</small></div>
              <div className="hp__promo-sale-text">
                <strong>Discount on all products</strong>
                <p>Free Delivery on orders above ₹1000 to nearest parcel service</p>
                <small>Terms and conditions apply</small>
              </div>
              {/* <div className="hp__promo-diyas">🪔🪔🪔</div> */}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="hp__section hp__section--white">
        <div className="hp__container">
          <h2 className="hp__section-title hp__section-title--dark" style={{textAlign:'center', marginBottom:'32px'}}>OUR SERVICES</h2>
          <div className="hp__services">
            {SERVICES.map((s,i)=>(
              <div key={i} className="hp__service">
                <div className="hp__service-icon">{s.icon}</div>
                <h3 className="hp__service-title">{s.title}</h3>
                <p className="hp__service-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="hp__stats-section">
        <div className="hp__container">
          <div className="hp__stats-label">SOME INTERESTING FACTS</div>
          <div className="hp__stats">
            <div className="hp__stat"><strong>1000+</strong><span>Happy Customers</span></div>
            <div className="hp__stat"><strong>250+</strong><span>Customer Reviews</span></div>
            <div className="hp__stat"><strong>4.5★</strong><span>Average Rating</span></div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="hp__section hp__section--light">
        <div className="hp__container">
          <h2 className="hp__section-title hp__section-title--dark" style={{textAlign:'center', marginBottom:'32px'}}>What our Customers Say</h2>
          <div className="hp__testi-grid">
            {TESTIMONIALS.map((t,i)=>(
              <div key={i} className="hp__testi-card">
                <div className="hp__testi-stars">{'★'.repeat(t.rating)}</div>
                <p className="hp__testi-text">"{t.text}"</p>
                <div className="hp__testi-footer">
                  <div className="hp__testi-avatar">{t.name[0]}</div>
                  <div><div className="hp__testi-name">{t.name}</div><div className="hp__testi-source">{t.source}</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT — compact, unique, warm orange-dark theme */}
      <section className="hp__about-section">
        <div className="hp__about-bursts" aria-hidden="true">
          {['🎆','🎇','✨','💥','🧨','✨','💥','🎇'].map((e,i)=>(
            <span key={i} className={`hp__burst hp__burst--${i+1}`}>{e}</span>
          ))}
        </div>
        <div className="hp__container hp__about-inner">
          <div className="hp__about-left">
            <span className="hp__about-badge">🏆 Since 2006</span>
            <h2 className="hp__about-title">About <span>Crackers World</span></h2>
            <p className="hp__about-desc">India's No.1 Sivakasi Crackers wholesale dealer. ISI certified, eco-friendly, delivered safely to your door — making every festival brighter.</p>
            <div className="hp__about-stats">
              <div className="hp__about-stat"><strong>18+</strong><span>Years</span></div>
              <div className="hp__about-stat-sep"/>
              <div className="hp__about-stat"><strong>500+</strong><span>Products</span></div>
              <div className="hp__about-stat-sep"/>
              <div className="hp__about-stat"><strong>10K+</strong><span>Customers</span></div>
            </div>
            <Link to="/products" className="hp__about-cta">🛒 Shop Now — 50% Off</Link>
          </div>
          <div className="hp__about-right">
            <div className="hp__about-card-sm hp__about-card-sm--a">
              <span>🎆</span>
              <div><h4>Premium Quality</h4><p>Genuine Sivakasi crackers, tested for safety</p></div>
            </div>
            <div className="hp__about-card-sm hp__about-card-sm--b">
              <span>🎁</span>
              <div><h4>Gift Boxes</h4><p>Curated bundles for every budget & occasion</p></div>
            </div>
            <div className="hp__about-card-sm hp__about-card-sm--c">
              <span>🌿</span>
              <div><h4>Eco Friendly</h4><p>Green crackers, reduced emissions, safe for all</p></div>
            </div>
            <div className="hp__about-card-sm hp__about-card-sm--d">
              <span>🚚</span>
              <div><h4>Fast Delivery</h4><p>Doorstep delivery across India, well-packed</p></div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}