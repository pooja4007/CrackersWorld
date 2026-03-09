import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export function LoginPage() {
  const { login } = useAuth();
  const { mergeAndLoad } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      // Merge guest cart immediately after login
      await mergeAndLoad();
      toast.success('Welcome back! 🎆');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page-enter" style={{ paddingTop: 'var(--nav-height)' }}>
      <div className="auth-page__bg" />
      <div className="auth-container">
        <div className="auth-card">
          {/* Header */}
          <div className="auth-card__header">
            <Link to="/" className="auth-card__logo">🎆 Crackers World</Link>
            <h1 className="auth-card__title">Welcome Back!</h1>
            <p className="auth-card__subtitle">Sign in to your account to continue</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form__field">
              <label className="auth-form__label">Email Address</label>
              <div className="auth-form__input-wrap">
                <svg className="auth-form__icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input
                  type="email"
                  className="form-input auth-form__input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-form__field">
              <label className="auth-form__label">Password</label>
              <div className="auth-form__input-wrap">
                <svg className="auth-form__icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="form-input auth-form__input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  autoComplete="current-password"
                />
                <button type="button" className="auth-form__toggle-pass" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="auth-form__row">
              <label className="auth-form__remember">
                <input type="checkbox" /> Remember me
              </label>
              <a href="#" className="auth-form__forgot">Forgot password?</a>
            </div>

            <button type="submit" className="btn-primary auth-form__submit" disabled={loading}>
              {loading ? (
                <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</>
              ) : 'Sign In →'}
            </button>
          </form>

          <div className="auth-card__footer">
            Don't have an account? <Link to="/register">Create one free →</Link>
          </div>

          {/* Demo credentials hint */}
          <div className="auth-demo-hint">
            <strong>Demo Admin:</strong> admin@crackersworld.com / Admin@12345
          </div>
        </div>

        <div className="auth-aside">
          <div className="auth-aside__content">
            <div className="auth-aside__emoji">🎆</div>
            <h2>India's #1 Online Crackers Store</h2>
            <ul className="auth-aside__perks">
              <li>✨ 500+ ISI certified products</li>
              <li>🚚 Free shipping above ₹500</li>
              <li>💳 100% secure payment</li>
              <li>🔄 Hassle-free returns</li>
              <li>📦 Doorstep delivery across India</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { mergeAndLoad } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
      });
      await mergeAndLoad();
      toast.success('Account created! Welcome to Crackers World 🎆');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page-enter" style={{ paddingTop: 'var(--nav-height)' }}>
      <div className="auth-page__bg" />
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-card__header">
            <Link to="/" className="auth-card__logo">🎆 Crackers World</Link>
            <h1 className="auth-card__title">Create Account</h1>
            <p className="auth-card__subtitle">Join thousands of happy customers</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form__row-2">
              <div className="auth-form__field">
                <label className="auth-form__label">First Name *</label>
                <input className="form-input" placeholder="Raj" value={form.firstName}
                  onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} required />
              </div>
              <div className="auth-form__field">
                <label className="auth-form__label">Last Name *</label>
                <input className="form-input" placeholder="Kumar" value={form.lastName}
                  onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} required />
              </div>
            </div>

            <div className="auth-form__field">
              <label className="auth-form__label">Email Address *</label>
              <div className="auth-form__input-wrap">
                <svg className="auth-form__icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input type="email" className="form-input auth-form__input" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
            </div>

            <div className="auth-form__field">
              <label className="auth-form__label">Phone Number</label>
              <input className="form-input" placeholder="9876543210 (optional)" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} pattern="[6-9][0-9]{9}" />
            </div>

            <div className="auth-form__field">
              <label className="auth-form__label">Password *</label>
              <div className="auth-form__input-wrap">
                <svg className="auth-form__icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input type={showPass ? 'text' : 'password'} className="form-input auth-form__input"
                  placeholder="Min. 6 characters" value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
                <button type="button" className="auth-form__toggle-pass" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <div className="auth-form__field">
              <label className="auth-form__label">Confirm Password *</label>
              <input type="password" className="form-input" placeholder="Repeat password"
                value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} required />
            </div>

            <p className="auth-form__terms">
              By creating an account, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
            </p>

            <button type="submit" className="btn-primary auth-form__submit" disabled={loading}>
              {loading ? (<><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</>) : 'Create Account →'}
            </button>
          </form>

          <div className="auth-card__footer">
            Already have an account? <Link to="/login">Sign in →</Link>
          </div>
        </div>

        <div className="auth-aside">
          <div className="auth-aside__content">
            <div className="auth-aside__emoji">🎇</div>
            <h2>Why Create an Account?</h2>
            <ul className="auth-aside__perks">
              <li>📦 Track all your orders in real-time</li>
              <li>💾 Save your delivery addresses</li>
              <li>❤️ Wishlist your favorite products</li>
              <li>🏷️ Get exclusive member discounts</li>
              <li>🔔 Festival sale early-bird access</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
