import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './QuickPurchasePage.css';

const getLowestPrice = (p) => {
  const prices = [p.pricePerPiece, p.pricePerPacket, p.pricePerBox].filter(Boolean);
  return prices.length ? Math.min(...prices) : 0;
};
const getDefaultType = (p) => {
  if (p.pricePerPiece)  return 'PIECE';
  if (p.pricePerPacket) return 'PACKET';
  if (p.pricePerBox)    return 'BOX';
  return 'PIECE';
};
const imgUrl = (p) =>
  p.imageUrl
    ? `http://localhost:8080/api${p.imageUrl}`
    : `https://via.placeholder.com/80x80/1a1a2e/ffd700?text=${encodeURIComponent((p.productName || 'C')[0])}`;

const TYPE_LABEL = { PIECE: '🔹 Piece', PACKET: '📦 Packet', BOX: '📫 Box' };
const CATEGORIES = ['All', 'Sparklers', 'Ground Chakkar', 'Sky Shots', 'Flower Pots', 'Atom Bombs', 'Rockets'];

/* ─── Row Component ──────────────────────────────────────── */
function ProductRow({ product, onAdded }) {
  const { addToCart } = useCart();

  const availableTypes = [
    product.pricePerPiece  ? { type: 'PIECE',  price: product.pricePerPiece  } : null,
    product.pricePerPacket ? { type: 'PACKET', price: product.pricePerPacket } : null,
    product.pricePerBox    ? { type: 'BOX',    price: product.pricePerBox    } : null,
  ].filter(Boolean);

  const [selectedType, setSelectedType] = useState(getDefaultType(product));
  const [qty, setQty]       = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded]   = useState(false);

  const getPriceForSelected = () => {
    if (selectedType === 'PIECE')  return product.pricePerPiece;
    if (selectedType === 'PACKET') return product.pricePerPacket;
    if (selectedType === 'BOX')    return product.pricePerBox;
    return 0;
  };

  const price = getPriceForSelected() || 0;
  const subtotal = price * qty;

  const handleAdd = async () => {
    setAdding(true);
    await addToCart(product, qty, selectedType);
    setAdding(false);
    setAdded(true);
    onAdded?.();
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className={`qp-row ${added ? 'qp-row--added' : ''}`}>

      {/* Col 1 — Image + name */}
      <div className="qp-row__info">
        <img
          src={imgUrl(product)}
          alt={product.productName}
          className="qp-row__img"
          onError={e => { e.target.src = `https://via.placeholder.com/64x64/1a1a2e/ffd700?text=C`; }}
        />
        <div className="qp-row__meta">
          <Link to={`/products/${product.id}`} className="qp-row__name">{product.productName}</Link>
          <span className="qp-row__cat">{product.category}</span>
          {product.featured && <span className="qp-row__featured">⭐ Featured</span>}
        </div>
      </div>

      {/* Col 2 — Type selector */}
      <div className="qp-row__types">
        {availableTypes.map(({ type, price: p }) => (
          <button
            key={type}
            className={`qp-type-btn ${selectedType === type ? 'qp-type-btn--active' : ''}`}
            onClick={() => setSelectedType(type)}
          >
            <span className="qp-type-btn__lbl">{TYPE_LABEL[type]}</span>
            <span className="qp-type-btn__price">₹{p?.toFixed(0)}</span>
          </button>
        ))}
      </div>

      {/* Col 3+4 — Qty + Subtotal wrapped together for mobile */}
      <div className="qp-row__qty-wrap">
        <div className="qp-row__qty">
          <button className="qp-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
          <span className="qp-qty-val">{qty}</span>
          <button className="qp-qty-btn" onClick={() => setQty(q => q + 1)}>+</button>
        </div>
        <div className="qp-row__sub">₹{subtotal.toFixed(0)}</div>
      </div>

      {/* Col 5 — Add button */}
      <button
        className={`qp-row__add ${added ? 'qp-row__add--done' : ''}`}
        onClick={handleAdd}
        disabled={adding}
      >
        {adding ? (
          <span className="qp-spinner" />
        ) : added ? (
          <><span>✓</span> Added!</>
        ) : (
          <><span>+</span> Add</>
        )}
      </button>
    </div>
  );
}

/* ─── Cart Mini-Summary ──────────────────────────────────── */
function CartMini({ cart, onCheckout }) {
  const items    = cart?.items  || [];
  const total    = cart?.totalPrice || 0;
  const count    = cart?.totalItems || 0;
  const shipping = total >= 500 ? 0 : 50;
  const tax      = total * 0.05;
  const grand    = total + shipping + tax;

  if (count === 0) return (
    <div className="qp-cart-mini qp-cart-mini--empty">
      <span className="qp-cart-mini__empty-icon">🛒</span>
      <p>Your cart is empty</p>
      <small>Add products from the list</small>
    </div>
  );

  return (
    <div className="qp-cart-mini">
      <div className="qp-cart-mini__hdr">
        <h3 className="qp-cart-mini__title">Cart Summary</h3>
        <span className="qp-cart-mini__count">{count} item{count !== 1 ? 's' : ''}</span>
      </div>

      <div className="qp-cart-mini__items">
        {items.map(item => (
          <div key={item.id} className="qp-cart-mini__item">
            <img
              src={item.productImage ? `http://localhost:8080/api${item.productImage}` : `https://via.placeholder.com/40x40/1a1a2e/ffd700?text=C`}
              alt={item.productName}
              className="qp-cart-mini__item-img"
              onError={e => { e.target.src = `https://via.placeholder.com/40x40/1a1a2e/ffd700?text=C`; }}
            />
            <div className="qp-cart-mini__item-info">
              <p className="qp-cart-mini__item-name">{item.productName}</p>
              <span className="qp-cart-mini__item-type">{TYPE_LABEL[item.quantityType]} × {item.quantity}</span>
            </div>
            <span className="qp-cart-mini__item-price">₹{(item.unitPrice * item.quantity).toFixed(0)}</span>
          </div>
        ))}
      </div>

      <div className="qp-cart-mini__totals">
        <div className="qp-cart-mini__row"><span>Subtotal</span><span>₹{total.toFixed(0)}</span></div>
        <div className="qp-cart-mini__row">
          <span>Shipping</span>
          <span className={shipping === 0 ? 'qp-free' : ''}>{shipping === 0 ? 'FREE 🎉' : `₹${shipping}`}</span>
        </div>
        <div className="qp-cart-mini__row"><span>GST (5%)</span><span>₹{tax.toFixed(0)}</span></div>
        {total < 500 && (
          <div className="qp-cart-mini__progress-wrap">
            <div className="qp-cart-mini__progress-bar">
              <div className="qp-cart-mini__progress-fill" style={{ width: `${Math.min((total / 500) * 100, 100)}%` }} />
            </div>
            <p className="qp-cart-mini__progress-msg">Add ₹{(500 - total).toFixed(0)} more for free shipping!</p>
          </div>
        )}
        <div className="qp-cart-mini__total-row"><span>Total</span><span>₹{grand.toFixed(0)}</span></div>
      </div>

      <div className="qp-cart-mini__actions">
        <button className="qp-cart-mini__checkout" onClick={onCheckout}>
          ⚡ Proceed to Checkout
        </button>
        <Link to="/cart" className="qp-cart-mini__view-cart">View Full Cart →</Link>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────── */
export default function QuickPurchasePage() {
  const { cart } = useCart();
  const navigate  = useNavigate();

  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [category,   setCategory]   = useState('All');
  const [sort,       setSort]       = useState('name');
  const [page,       setPage]       = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [addedCount, setAddedCount] = useState(0);
  const searchRef = useRef(null);
  const SIZE = 20;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      const params = { page, size: SIZE, sortBy: 'productName', direction: 'asc' };
      if (search.trim()) {
        res = await productAPI.search(search.trim(), params);
      } else if (category !== 'All') {
        res = await productAPI.getByCategory(category, params);
      } else {
        res = await productAPI.getAll(params);
      }
      const data = res.data.data;
      setProducts(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { setPage(0); }, [search, category]);

  const sorted = [...products].sort((a, b) => {
    if (sort === 'price-asc')  return getLowestPrice(a) - getLowestPrice(b);
    if (sort === 'price-desc') return getLowestPrice(b) - getLowestPrice(a);
    if (sort === 'rating')     return (b.averageRating || 0) - (a.averageRating || 0);
    return a.productName.localeCompare(b.productName);
  });

  const handleCheckout = () => {
    if (!cart?.items?.length) { toast.error('Your cart is empty!'); return; }
    navigate('/checkout');
  };

  return (
    <div className="qp page-enter" style={{ paddingTop: 'var(--nav-height)' }}>
      <div className="container">

        {/* PAGE HEADER */}
        <div className="qp-header">
          <div>
            <h1 className="qp-header__title">⚡ Quick Purchase</h1>
            <p className="qp-header__sub">Browse, pick quantity type, set qty and add to cart — all in one place.</p>
          </div>
          <div className="qp-header__cart-pill">
            <span>🛒</span>
            <span>{cart?.totalItems || 0} items</span>
            <span className="qp-header__cart-total">₹{(cart?.totalPrice || 0).toFixed(0)}</span>
          </div>
        </div>

        {/* FILTERS */}
        <div className="qp-filters">
          <div className="qp-search-wrap">
            <svg className="qp-search-ico" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              ref={searchRef}
              className="qp-search"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="qp-search-clear" onClick={() => setSearch('')}>×</button>}
          </div>
          <div className="qp-cats">
            {CATEGORIES.map(c => (
              <button key={c} className={`qp-cat ${category === c ? 'qp-cat--active' : ''}`} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* TWO-COLUMN LAYOUT */}
        <div className="qp-body">

          {/* Products list */}
          <div className="qp-list-wrap">
            <div className="qp-list-head">
              <span>Product</span>
              <span>Quantity Type</span>
              <span>Qty / Subtotal</span>
              <span>Add</span>
            </div>

            {loading ? (
              <div className="qp-loading">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="qp-skeleton" style={{ '--di': i }} />
                ))}
              </div>
            ) : sorted.length === 0 ? (
              <div className="qp-empty">
                <span>🔍</span>
                <p>No products found. Try a different search or category.</p>
                <button className="abt-btn-primary" onClick={() => { setSearch(''); setCategory('All'); }}>
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="qp-list">
                {sorted.map(p => (
                  <ProductRow key={p.id} product={p} onAdded={() => setAddedCount(c => c + 1)} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="qp-pagination">
                <button className="qp-page-btn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <span className="qp-page-info">Page {page + 1} of {totalPages}</span>
                <button className="qp-page-btn" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            )}
          </div>

          {/* Sticky sidebar */}
          <aside className="qp-sidebar">
            <CartMini cart={cart} onCheckout={handleCheckout} />
            <div className="qp-tips">
              <div className="qp-tip"><span>💡</span><p>Click quantity type buttons to switch between Per Piece, Packet and Box pricing.</p></div>
              <div className="qp-tip"><span>🚚</span><p>Free shipping on orders above ₹500.</p></div>
              <div className="qp-tip"><span>✅</span><p>All products are ISI certified and eco-friendly.</p></div>
            </div>
          </aside>
        </div>

      </div>
    </div>
  );
}