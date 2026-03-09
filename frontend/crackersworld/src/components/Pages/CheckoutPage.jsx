import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import './CheckoutPage.css';

// Load Stripe — reads from .env
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 'pk_test_REPLACE_ME');

const CARD_STYLE = {
  style: {
    base: {
      color: '#f8f9fa',
      fontFamily: 'DM Sans, sans-serif',
      fontSize: '16px',
      '::placeholder': { color: '#8892a4' },
      iconColor: '#ffd700',
    },
    invalid: { color: '#e63946', iconColor: '#e63946' },
  },
};

// ─── Inner form (must be inside <Elements>) ───────────────────────────────────
function CheckoutForm({ addresses: initialAddresses, cart, total, subtotal, shipping, tax }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const [addressList, setAddressList] = useState(initialAddresses);
  const [selectedAddress, setSelectedAddress] = useState(initialAddresses[0]?.id || null);
  const [paymentMethod, setPaymentMethod] = useState('STRIPE');
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(initialAddresses.length === 0);
  const [newAddress, setNewAddress] = useState({
    fullName: '', phone: '', addressLine1: '', addressLine2: '',
    landmark: '', city: '', state: '', pincode: '', country: 'India', isDefault: false,
  });

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/addresses', newAddress);
      const added = res.data.data;
      setAddressList(prev => [...prev, added]);
      setSelectedAddress(added.id);
      setShowAddAddress(false);
      setNewAddress({ fullName:'',phone:'',addressLine1:'',addressLine2:'',landmark:'',city:'',state:'',pincode:'',country:'India',isDefault:false });
      toast.success('Address added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    setProcessing(true);
    try {
      const checkoutRes = await api.post('/orders/checkout', {
        addressId: selectedAddress,
        paymentMethod,
        notes,
      });
      const { clientSecret, paymentIntentId, orderNumber, amount, currency } = checkoutRes.data.data;

      // COD path
      if (paymentMethod === 'COD') {
        toast.success(`Order ${orderNumber} placed! 🎆`);
        await clearCart();
        navigate('/order-success', { state: { orderNumber, paymentMethod: 'COD', total } });
        return;
      }

      // Stripe path
      if (!stripe || !elements) { toast.error('Stripe not ready. Please refresh.'); setProcessing(false); return; }

      const cardNumber = elements.getElement(CardNumberElement);
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: cardNumber },
      });

      if (error) {
        toast.error(error.message || 'Payment failed');
        setProcessing(false);
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        await api.post(`/orders/confirm-payment?paymentIntentId=${paymentIntent.id}`);
        toast.success(`Payment successful! Order ${orderNumber} confirmed 🎇`);
        await clearCart();
        navigate('/order-success', { state: { orderNumber, paymentMethod: 'STRIPE', total } });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <div className="checkout-layout">
      {/* LEFT COLUMN */}
      <div className="checkout-left">

        {/* STEP 1: Address */}
        <section className="checkout-section">
          <h2 className="checkout-section__title">
            <span className="checkout-step">1</span> Delivery Address
          </h2>

          {addressList.length === 0 && !showAddAddress && (
            <p className="checkout-empty-msg">No saved addresses. Add one below.</p>
          )}

          <div className="address-list">
            {addressList.map(addr => (
              <label key={addr.id} className={`address-card ${selectedAddress === addr.id ? 'selected' : ''}`}>
                <input type="radio" name="address" value={addr.id}
                  checked={selectedAddress === addr.id}
                  onChange={() => setSelectedAddress(addr.id)} />
                <div className="address-card__body">
                  <div className="address-card__name">
                    {addr.fullName}
                    {addr.isDefault && <span className="badge-default">Default</span>}
                  </div>
                  <div className="address-card__line">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</div>
                  {addr.landmark && <div className="address-card__line text-muted">{addr.landmark}</div>}
                  <div className="address-card__line">{addr.city}, {addr.state} – {addr.pincode}</div>
                  <div className="address-card__line">{addr.country}</div>
                  <div className="address-card__phone">📞 {addr.phone}</div>
                </div>
              </label>
            ))}
          </div>

          <button type="button" className="btn-add-address" onClick={() => setShowAddAddress(v => !v)}>
            {showAddAddress ? '✕ Cancel' : '+ Add New Address'}
          </button>

          {showAddAddress && (
            <form className="add-address-form" onSubmit={handleAddAddress}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input required value={newAddress.fullName} onChange={e => setNewAddress(p => ({...p, fullName: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input required value={newAddress.phone} onChange={e => setNewAddress(p => ({...p, phone: e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label>Address Line 1 *</label>
                <input required value={newAddress.addressLine1} onChange={e => setNewAddress(p => ({...p, addressLine1: e.target.value}))} />
              </div>
              <div className="form-group">
                <label>Address Line 2</label>
                <input value={newAddress.addressLine2} onChange={e => setNewAddress(p => ({...p, addressLine2: e.target.value}))} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Landmark</label>
                  <input value={newAddress.landmark} onChange={e => setNewAddress(p => ({...p, landmark: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>City *</label>
                  <input required value={newAddress.city} onChange={e => setNewAddress(p => ({...p, city: e.target.value}))} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>State *</label>
                  <input required value={newAddress.state} onChange={e => setNewAddress(p => ({...p, state: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label>Pincode *</label>
                  <input required value={newAddress.pincode} onChange={e => setNewAddress(p => ({...p, pincode: e.target.value}))} />
                </div>
              </div>
              <label className="form-check">
                <input type="checkbox" checked={newAddress.isDefault}
                  onChange={e => setNewAddress(p => ({...p, isDefault: e.target.checked}))} />
                Set as default address
              </label>
              <button type="submit" className="btn-primary" style={{marginTop:'12px'}}>Save Address</button>
            </form>
          )}
        </section>

        {/* STEP 2: Payment */}
        <section className="checkout-section">
          <h2 className="checkout-section__title">
            <span className="checkout-step">2</span> Payment Method
          </h2>

          <div className="payment-options">
            <label className={`payment-option ${paymentMethod === 'STRIPE' ? 'selected' : ''}`}>
              <input type="radio" name="payment" value="STRIPE"
                checked={paymentMethod === 'STRIPE'} onChange={() => setPaymentMethod('STRIPE')} />
              <span className="payment-option__icon">💳</span>
              <div className="payment-option__label">
                <div className="payment-option__title">Pay Online (Card)</div>
                <div className="payment-option__sub">Secure payment via Stripe</div>
              </div>
              <div className="payment-option__badges">
                <span className="card-badge">VISA</span>
                <span className="card-badge">MC</span>
                <span className="card-badge">RuPay</span>
              </div>
            </label>

            <label className={`payment-option ${paymentMethod === 'COD' ? 'selected' : ''}`}>
              <input type="radio" name="payment" value="COD"
                checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
              <span className="payment-option__icon">🏠</span>
              <div className="payment-option__label">
                <div className="payment-option__title">Cash on Delivery</div>
                <div className="payment-option__sub">Pay when your order arrives</div>
              </div>
            </label>
          </div>

          {paymentMethod === 'STRIPE' && (
            <div className="stripe-card-fields">
              <div className="form-group">
                <label>Card Number</label>
                <div className="stripe-input-wrap"><CardNumberElement options={CARD_STYLE} /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry Date</label>
                  <div className="stripe-input-wrap"><CardExpiryElement options={CARD_STYLE} /></div>
                </div>
                <div className="form-group">
                  <label>CVC</label>
                  <div className="stripe-input-wrap"><CardCvcElement options={CARD_STYLE} /></div>
                </div>
              </div>
              <div className="stripe-secure-badge">
                🔒 Secured by Stripe — your card details are never stored on our servers
              </div>
            </div>
          )}
        </section>

        {/* STEP 3: Notes */}
        <section className="checkout-section">
          <h2 className="checkout-section__title">
            <span className="checkout-step">3</span> Order Notes
            <span style={{fontWeight:400,fontSize:'14px',color:'var(--brand-muted)',marginLeft:'8px'}}>(optional)</span>
          </h2>
          <textarea className="checkout-notes" placeholder="Any special instructions..."
            value={notes} onChange={e => setNotes(e.target.value)} rows={3} />
        </section>
      </div>

      {/* RIGHT COLUMN: Summary */}
      <div className="checkout-right">
        <div className="order-summary">
          <h2 className="order-summary__title">Order Summary</h2>

          <div className="order-summary__items">
            {cart.items.map(item => (
              <div key={item.id} className="summary-item">
                <img
                  src={item.productImage
                    ? `http://localhost:8080/api${item.productImage}`
                    : `https://via.placeholder.com/56x56/1a1a2e/ffd700?text=${encodeURIComponent(item.productName?.[0]||'C')}`}
                  alt={item.productName}
                  className="summary-item__img"
                />
                <div className="summary-item__info">
                  <div className="summary-item__name">{item.productName}</div>
                  <div className="summary-item__meta">
                    {item.quantity} × {item.quantityType?.toLowerCase()} — ₹{item.unitPrice?.toFixed(2)}
                  </div>
                </div>
                <div className="summary-item__price">₹{item.subtotal?.toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="order-summary__divider" />
          <div className="order-summary__row"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
          <div className="order-summary__row">
            <span>Shipping</span>
            <span style={{color: shipping===0 ? '#4caf50' : 'inherit'}}>
              {shipping === 0 ? 'FREE 🎉' : `₹${shipping.toFixed(2)}`}
            </span>
          </div>
          <div className="order-summary__row"><span>GST (5%)</span><span>₹{tax.toFixed(2)}</span></div>
          {shipping === 0 && <div className="free-shipping-badge">✅ You qualify for free shipping!</div>}
          <div className="order-summary__divider" />
          <div className="order-summary__total"><span>Total</span><span>₹{total.toFixed(2)}</span></div>

          <button className="btn-primary checkout-place-btn" onClick={handlePlaceOrder}
            disabled={processing || (paymentMethod === 'STRIPE' && !stripe)}>
            {processing
              ? <><span className="btn-spinner" /> Processing...</>
              : paymentMethod === 'COD'
                ? `Place Order — ₹${total.toFixed(2)}`
                : `Pay ₹${total.toFixed(2)} Securely`}
          </button>

          <p className="checkout-terms">
            By placing this order you agree to our <Link to="/" style={{color:'var(--brand-gold)'}}>Terms &amp; Conditions</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── CheckoutPage wrapper ─────────────────────────────────────────────────────
export function CheckoutPage() {
  const { cart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  const subtotal = cart?.totalPrice || 0;
  const shipping = subtotal > 0 && subtotal < 500 ? 50 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (!user) { navigate('/login', { state: { from: '/checkout' } }); return; }
    api.get('/addresses')
      .then(res => setAddresses(res.data.data || []))
      .catch(() => setAddresses([]))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  if (!user || loading) {
    return (
      <div style={{paddingTop:'var(--nav-height)',minHeight:'60vh',display:'flex',justifyContent:'center',alignItems:'center'}}>
        <div className="spinner" />
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div style={{paddingTop:'var(--nav-height)',minHeight:'60vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:'64px'}}>🛒</div>
          <h2 style={{fontFamily:'var(--font-heading)',marginBottom:'12px'}}>Your cart is empty</h2>
          <Link to="/products" className="btn-primary">Start Shopping 🎆</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page page-enter" style={{paddingTop:'var(--nav-height)'}}>
      <div className="container">
        <div className="checkout-header">
          <h1 className="checkout-title">Checkout</h1>
          <Link to="/cart" className="checkout-back">← Back to Cart</Link>
        </div>
        <Elements stripe={stripePromise}>
          <CheckoutForm addresses={addresses} cart={cart} total={total} subtotal={subtotal} shipping={shipping} tax={tax} />
        </Elements>
      </div>
    </div>
  );
}

// ─── OrderSuccessPage ─────────────────────────────────────────────────────────
export function OrderSuccessPage() {
  const navigate = useNavigate();
  // Read state passed via navigate()
  const state = window.history.state?.usr || {};
  const { orderNumber, paymentMethod, total } = state;

  return (
    <div className="success-page page-enter" style={{paddingTop:'var(--nav-height)'}}>
      <div className="container">
        <div className="success-card">
          <div className="success-icon">🎆</div>
          <h1 className="success-title">Order Placed Successfully!</h1>
          <p className="success-sub">Your crackers are on their way. Get ready to light up the celebrations! 🎇</p>

          {orderNumber && (
            <div className="success-details">
              <div className="success-detail-row">
                <span>Order Number</span>
                <strong style={{color:'var(--brand-gold)'}}>{orderNumber}</strong>
              </div>
              {total != null && (
                <div className="success-detail-row">
                  <span>Amount {paymentMethod === 'COD' ? '(pay on delivery)' : 'Paid'}</span>
                  <strong>₹{Number(total).toFixed(2)}</strong>
                </div>
              )}
              <div className="success-detail-row">
                <span>Payment</span>
                <strong>{paymentMethod === 'COD' ? '🏠 Cash on Delivery' : '✅ Paid via Card'}</strong>
              </div>
            </div>
          )}

          <div className="success-actions">
            <Link to="/" className="btn-outline" style={{marginRight:'12px'}}>← Back to Home</Link>
            <Link to="/products" className="btn-primary">Continue Shopping 🛒</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ProfilePage stub ─────────────────────────────────────────────────────────
export function ProfilePage() {
  return (
    <div style={{paddingTop:'var(--nav-height)',minHeight:'80vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{textAlign:'center',padding:'40px'}}>
        <div style={{fontSize:'64px',marginBottom:'24px'}}>👤</div>
        <h2 style={{fontFamily:'var(--font-heading)',fontSize:'28px',marginBottom:'12px'}}>My Profile</h2>
        <p style={{color:'var(--brand-muted)',marginBottom:'24px'}}>
          Profile management, order history and address book — ready for Phase 2.
        </p>
        <Link to="/" className="btn-primary">← Back to Home</Link>
      </div>
    </div>
  );
}