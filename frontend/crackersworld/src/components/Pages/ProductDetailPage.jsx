import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './ProductDetailPage.css';

const QUANTITY_TYPES = ['PIECE', 'PACKET', 'BOX'];

function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-input">
      {[1,2,3,4,5].map(star => (
        <button
          key={star}
          type="button"
          className={`star-input__star ${star <= (hover || value) ? 'filled' : ''}`}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
        >★</button>
      ))}
      <span className="star-input__label">{value ? `${value} / 5` : 'Select rating'}</span>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '', title: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    productAPI.getById(id)
      .then(r => {
        const p = r.data.data;
        setProduct(p);
        // Set first available quantity type
        if (p.pricePerPiece) setSelectedType('PIECE');
        else if (p.pricePerPacket) setSelectedType('PACKET');
        else if (p.pricePerBox) setSelectedType('BOX');
      })
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));

    // Load reviews from local storage (since review endpoint may not exist yet)
    const stored = JSON.parse(localStorage.getItem(`reviews_${id}`) || '[]');
    setReviews(stored);
    setReviewsLoading(false);
  }, [id]);

  const getPrice = (type) => {
    if (type === 'PIECE') return product?.pricePerPiece;
    if (type === 'PACKET') return product?.pricePerPacket;
    if (type === 'BOX') return product?.pricePerBox;
    return null;
  };

  const getMrp = (type) => {
    if (type === 'PIECE') return product?.mrpPerPiece;
    if (type === 'PACKET') return product?.mrpPerPacket;
    if (type === 'BOX') return product?.mrpPerBox;
    return null;
  };

  const getStock = (type) => {
    if (type === 'PIECE') return product?.stockPerPiece;
    if (type === 'PACKET') return product?.stockPerPacket;
    if (type === 'BOX') return product?.stockPerBox;
    return 0;
  };

  const currentPrice = getPrice(selectedType);
  const currentMrp = getMrp(selectedType);
  const currentStock = getStock(selectedType);
  const discount = currentMrp && currentPrice ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100) : null;

  const handleAddToCart = async () => {
    if (!selectedType) { toast.error('Please select a quantity type'); return; }
    if (quantity > currentStock) { toast.error(`Only ${currentStock} available`); return; }
    setAdding(true);
    await addToCart(product, quantity, selectedType);
    setAdding(false);
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!newReview.rating) { toast.error('Please select a rating'); return; }
    if (!newReview.comment.trim()) { toast.error('Please write a review'); return; }

    setSubmittingReview(true);
    const review = {
      id: Date.now(),
      userName: user?.fullName || 'Customer',
      rating: newReview.rating,
      title: newReview.title,
      comment: newReview.comment,
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }),
      verified: !!user,
    };

    const updated = [review, ...reviews];
    localStorage.setItem(`reviews_${id}`, JSON.stringify(updated));
    setReviews(updated);
    setNewReview({ rating: 0, comment: '', title: '' });
    toast.success('Review added! 🎉');
    setSubmittingReview(false);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : (product?.averageRating || 0).toFixed(1);

  const allImages = product ? [
    product.imageUrl,
    ...(product.additionalImages || [])
  ].filter(Boolean) : [];

  const imgUrl = (url) => url ? `http://localhost:8080/api${url}` : `https://via.placeholder.com/500x500/1a1a2e/ffd700?text=${encodeURIComponent(product?.productName?.[0] || 'C')}`;

  if (loading) {
    return (
      <div className="pdp-loading" style={{ paddingTop: 'var(--nav-height)' }}>
        <div className="container">
          <div className="pdp-skeleton__grid">
            <div className="pdp-skeleton__img" />
            <div className="pdp-skeleton__info">
              {[...Array(5)].map((_, i) => <div key={i} className="pdp-skeleton__line" style={{ width: `${[80, 60, 100, 40, 70][i]}%`, height: [28, 20, 16, 48, 16][i] }} />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="pdp page-enter" style={{ paddingTop: 'var(--nav-height)' }}>
      <div className="container">
        {/* Breadcrumb */}
        <div className="pdp__breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to="/products">Products</Link>
          <span>›</span>
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
          <span>›</span>
          <span className="pdp__breadcrumb-current">{product.productName}</span>
        </div>

        {/* Main product area */}
        <div className="pdp__main">
          {/* Images */}
          <div className="pdp__images">
            <div className="pdp__main-img-wrap">
              <img
                src={allImages[activeImage] ? imgUrl(allImages[activeImage]) : imgUrl(null)}
                alt={product.productName}
                className="pdp__main-img"
                onError={e => { e.target.src = `https://via.placeholder.com/500x500/1a1a2e/ffd700?text=${encodeURIComponent(product.productName[0])}`; }}
              />
              {discount && <div className="pdp__discount-badge">{discount}% OFF</div>}
              {product.featured && <div className="pdp__featured-badge">⭐ Featured</div>}
            </div>
            {allImages.length > 1 && (
              <div className="pdp__thumbs">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    className={`pdp__thumb ${activeImage === i ? 'active' : ''}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={imgUrl(img)} alt={`View ${i+1}`} onError={e => { e.target.src = `https://via.placeholder.com/80x80/1a1a2e/ffd700?text=${i+1}`; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="pdp__info">
            <div className="pdp__category-badge">{product.category}</div>
            <h1 className="pdp__title">{product.productName}</h1>

            {/* Rating summary */}
            <div className="pdp__rating-row">
              <div className="pdp__stars">
                {'★'.repeat(Math.round(parseFloat(avgRating)))}{'☆'.repeat(5 - Math.round(parseFloat(avgRating)))}
              </div>
              <span className="pdp__rating-value">{avgRating}</span>
              <span className="pdp__review-count">({reviews.length + (product.reviewCount || 0)} reviews)</span>
              {product.brand && <span className="pdp__brand">Brand: <strong>{product.brand}</strong></span>}
            </div>

            {/* Price */}
            <div className="pdp__price-block">
              {currentPrice ? (
                <>
                  <span className="pdp__price">₹{currentPrice.toFixed(2)}</span>
                  {currentMrp && currentMrp > currentPrice && (
                    <span className="pdp__mrp">₹{currentMrp.toFixed(2)}</span>
                  )}
                  {discount && <span className="pdp__discount-tag">{discount}% off</span>}
                </>
              ) : (
                <span className="pdp__price-select">Select quantity type</span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="pdp__description">{product.description}</p>
            )}

            {/* Quantity Type Selector */}
            <div className="pdp__section">
              <div className="pdp__section-label">
                Quantity Type
                <span className="pdp__section-hint">Price changes with type</span>
              </div>
              <div className="pdp__type-options">
                {QUANTITY_TYPES.map(type => {
                  const price = getPrice(type);
                  const stock = getStock(type);
                  const mrp = getMrp(type);
                  const disc = mrp && price ? Math.round(((mrp - price) / mrp) * 100) : null;
                  const available = price !== null && price !== undefined;
                  return (
                    <button
                      key={type}
                      className={`pdp__type-option ${selectedType === type ? 'active' : ''} ${!available ? 'disabled' : ''}`}
                      onClick={() => available && setSelectedType(type)}
                      disabled={!available}
                    >
                      <span className="pdp__type-name">
                        {type === 'PIECE' ? '🔹 Per Piece' : type === 'PACKET' ? '📦 Per Packet' : '📫 Per Box'}
                      </span>
                      {available ? (
                        <>
                          <span className="pdp__type-price">₹{price?.toFixed(2)}</span>
                          {disc && <span className="pdp__type-disc">{disc}% off</span>}
                          <span className="pdp__type-stock">Stock: {stock}</span>
                        </>
                      ) : (
                        <span className="pdp__type-na">Not Available</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Counter */}
            <div className="pdp__section">
              <div className="pdp__section-label">Quantity</div>
              <div className="pdp__qty-row">
                <div className="pdp__qty-ctrl">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="pdp__qty-btn">−</button>
                  <span className="pdp__qty-value">{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(currentStock || 99, q + 1))} className="pdp__qty-btn">+</button>
                </div>
                {currentStock !== undefined && (
                  <span className={`pdp__stock-label ${currentStock <= 5 ? 'low' : currentStock > 0 ? 'in' : 'out'}`}>
                    {currentStock === 0 ? '❌ Out of Stock' : currentStock <= 5 ? `⚠️ Only ${currentStock} left!` : `✅ In Stock (${currentStock})`}
                  </span>
                )}
              </div>
            </div>

            {/* Quantity details */}
            {(product.piecesPerBox || product.piecesPerPacket) && (
              <div className="pdp__qty-info">
                {product.piecesPerBox && <span>📫 1 Box = {product.piecesPerBox} Pieces</span>}
                {product.piecesPerPacket && <span>📦 1 Packet = {product.piecesPerPacket} Pieces</span>}
              </div>
            )}

            {/* Add to Cart */}
            <div className="pdp__actions">
              <button
                className="pdp__add-to-cart btn-primary"
                onClick={handleAddToCart}
                disabled={adding || currentStock === 0 || !selectedType}
              >
                {adding ? (
                  <><span className="spinner" style={{width:18, height:18, borderWidth:2}} /> Adding...</>
                ) : (
                  <>🛒 Add to Cart — ₹{currentPrice ? (currentPrice * quantity).toFixed(2) : '—'}</>
                )}
              </button>
              <button
                className="pdp__buy-now btn-outline"
                onClick={handleBuyNow}
                disabled={adding || currentStock === 0 || !selectedType}
              >
                ⚡ Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className="pdp__trust">
              <div className="pdp__trust-item">
                <span>🚚</span> Free shipping above ₹500
              </div>
              <div className="pdp__trust-item">
                <span>✅</span> ISI Certified Safe
              </div>
              <div className="pdp__trust-item">
                <span>🔄</span> 7-day returns
              </div>
              <div className="pdp__trust-item">
                <span>🔒</span> Secure payment
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="pdp__reviews">
          <div className="pdp__reviews-header">
            <h2 className="pdp__reviews-title">Customer Reviews</h2>
            <span className="pdp__reviews-count-pill">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          </div>

          {/* ── Two-column layout: LEFT = list, RIGHT = summary + form ── */}
          <div className="pdp__reviews-body">

            {/* ── LEFT: Review cards ── */}
            <div className="pdp__reviews-left">
              <div className="pdp__review-list">
                {reviewsLoading ? (
                  <div className="pdp__reviews-loading">Loading reviews…</div>
                ) : reviews.length > 0 ? (
                  reviews.map(review => (
                    <div key={review.id} className="pdp__review-item">
                      <div className="pdp__review-header">
                        <div className="pdp__reviewer-avatar">{review.userName?.[0]?.toUpperCase()}</div>
                        <div className="pdp__reviewer-info">
                          <div className="pdp__reviewer-name">
                            {review.userName}
                            {review.verified && <span className="pdp__verified-badge">✓ Verified</span>}
                          </div>
                          <div className="pdp__review-date">{review.date}</div>
                        </div>
                        <div className="pdp__review-stars">
                          {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                        </div>
                      </div>
                      {review.title && <div className="pdp__review-title">{review.title}</div>}
                      <p className="pdp__review-comment">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <div className="pdp__no-reviews">
                    <span>💬</span>
                    <p>No reviews yet. Be the first!</p>
                  </div>
                )}
              </div>
            </div>

            {/* ── RIGHT: Summary + Write review form ── */}
            <div className="pdp__reviews-right">

              {/* Rating summary */}
              <div className="pdp__reviews-summary">
                <div className="pdp__reviews-avg">
                  <div className="pdp__reviews-avg-number">{avgRating}</div>
                  <div className="pdp__reviews-avg-stars">
                    {'★'.repeat(Math.round(parseFloat(avgRating)))}{'☆'.repeat(5 - Math.round(parseFloat(avgRating)))}
                  </div>
                  <div className="pdp__reviews-avg-count">Based on {reviews.length} reviews</div>
                </div>
                <div className="pdp__reviews-bars">
                  {[5,4,3,2,1].map(star => {
                    const count = reviews.filter(r => r.rating === star).length;
                    const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={star} className="pdp__reviews-bar-row">
                        <span className="pdp__reviews-bar-label">{star}★</span>
                        <div className="pdp__reviews-bar">
                          <div className="pdp__reviews-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="pdp__reviews-bar-count">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Write review form */}
              <div className="pdp__review-form-wrap">
                <h3 className="pdp__review-form-title">Write a Review</h3>
                {!user && (
                  <p className="pdp__review-login-note">
                    <Link to="/login">Login</Link> for a verified review, or post as guest.
                  </p>
                )}
                <form className="pdp__review-form" onSubmit={handleSubmitReview}>
                  <div className="pdp__review-form-row">
                    <label>Rating *</label>
                    <StarInput value={newReview.rating} onChange={v => setNewReview(r => ({ ...r, rating: v }))} />
                  </div>
                  <div className="pdp__review-form-row">
                    <label>Title</label>
                    <input
                      className="form-input"
                      placeholder="Summarize your experience"
                      value={newReview.title}
                      onChange={e => setNewReview(r => ({ ...r, title: e.target.value }))}
                    />
                  </div>
                  <div className="pdp__review-form-row">
                    <label>Review *</label>
                    <textarea
                      className="form-input"
                      placeholder="Share your experience…"
                      rows={4}
                      value={newReview.comment}
                      onChange={e => setNewReview(r => ({ ...r, comment: e.target.value }))}
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                  <button type="submit" className="btn-primary" disabled={submittingReview} style={{ width: '100%' }}>
                    {submittingReview ? 'Submitting…' : '✍️ Submit Review'}
                  </button>
                </form>
              </div>

            </div>{/* end right */}
          </div>{/* end reviews-body */}
        </section>
      </div>
    </div>
  );
}