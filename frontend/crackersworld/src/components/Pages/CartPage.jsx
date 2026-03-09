import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import './CartPage.css';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const items = cart?.items || [];
  const subtotal = cart?.totalPrice || 0;
  const shipping = subtotal >= 500 ? 0 : 50;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  if (loading) {
    return (
      <div style={{ paddingTop: 'var(--nav-height)', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="cart-page page-enter" style={{ paddingTop: 'var(--nav-height)' }}>
      <div className="container">
        <div className="cart-page__header">
          <h1 className="cart-page__title">Shopping Cart</h1>
          <span className="cart-page__count">{items.length} item{items.length !== 1 ? 's' : ''}</span>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty__icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any crackers yet!</p>
            <Link to="/products" className="btn-primary">Start Shopping 🎆</Link>
          </div>
        ) : (
          <div className="cart-page__body">
            {/* Items */}
            <div className="cart-items">
              {items.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item__img-wrap">
                    <img
                      src={item.productImage ? `http://localhost:8080/api${item.productImage}` : `https://via.placeholder.com/80x80/1a1a2e/ffd700?text=${encodeURIComponent(item.productName?.[0] || 'C')}`}
                      alt={item.productName}
                      className="cart-item__img"
                      onError={e => { e.target.src = `https://via.placeholder.com/80x80/1a1a2e/ffd700?text=C`; }}
                    />
                  </div>
                  <div className="cart-item__details">
                    <Link to={`/products/${item.productId}`} className="cart-item__name">{item.productName}</Link>
                    <div className="cart-item__type">
                      <span className="cart-item__type-badge">
                        {item.quantityType === 'PIECE' ? '🔹 Per Piece' : item.quantityType === 'PACKET' ? '📦 Per Packet' : '📫 Per Box'}
                      </span>
                    </div>
                    <div className="cart-item__unit-price">₹{item.unitPrice?.toFixed(2)} each</div>
                  </div>

                  <div className="cart-item__qty">
                    <button className="cart-item__qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                    <span className="cart-item__qty-value">{item.quantity}</span>
                    <button className="cart-item__qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>

                  <div className="cart-item__subtotal">
                    ₹{((item.unitPrice || 0) * (item.quantity || 1)).toFixed(2)}
                  </div>

                  <button className="cart-item__remove" onClick={() => removeItem(item.id)} aria-label="Remove item">
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="cart-summary">
              <h3 className="cart-summary__title">Order Summary</h3>

              <div className="cart-summary__lines">
                <div className="cart-summary__line">
                  <span>Subtotal ({items.length} items)</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="cart-summary__line">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'cart-summary__free' : ''}>
                    {shipping === 0 ? '🎉 FREE' : `₹${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="cart-summary__line">
                  <span>GST (5%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="cart-summary__divider" />
                <div className="cart-summary__line cart-summary__total">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              {subtotal < 500 && (
                <div className="cart-summary__free-shipping-hint">
                  🚚 Add ₹{(500 - subtotal).toFixed(2)} more for FREE shipping!
                  <div className="cart-summary__progress">
                    <div className="cart-summary__progress-fill" style={{ width: `${Math.min(100, (subtotal / 500) * 100)}%` }} />
                  </div>
                </div>
              )}

              {user ? (
                <button className="btn-primary cart-summary__checkout" onClick={() => navigate('/checkout')}>
                  Proceed to Checkout →
                </button>
              ) : (
                <div className="cart-summary__login-notice">
                  <p>Please login to proceed to checkout</p>
                  <Link to="/login" state={{ from: { pathname: '/checkout' } }} className="btn-primary" style={{ display: 'block', textAlign: 'center', marginTop: '12px' }}>
                    Login to Checkout →
                  </Link>
                  <Link to="/register" className="btn-outline" style={{ display: 'block', textAlign: 'center', marginTop: '8px' }}>
                    Create Account
                  </Link>
                </div>
              )}

              <Link to="/products" className="cart-summary__continue">← Continue Shopping</Link>

              <div className="cart-summary__trust">
                <span>🔒 Secure Checkout</span>
                <span>✅ ISI Certified</span>
                <span>🚚 Fast Delivery</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
