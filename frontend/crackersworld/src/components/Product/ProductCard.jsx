import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const getLowestPrice = () => {
    const prices = [product.pricePerPiece, product.pricePerPacket, product.pricePerBox].filter(Boolean);
    return prices.length ? Math.min(...prices) : null;
  };

  const getDefaultType = () => {
    if (product.pricePerPiece) return 'PIECE';
    if (product.pricePerPacket) return 'PACKET';
    if (product.pricePerBox) return 'BOX';
    return 'PIECE';
  };

  const getDiscount = () => {
    const mrp = product.mrpPerPiece || product.mrpPerPacket || product.mrpPerBox;
    const price = getLowestPrice();
    if (mrp && price && mrp > price) {
      return Math.round(((mrp - price) / mrp) * 100);
    }
    return null;
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await addToCart(product, 1, getDefaultType());
    setAdding(false);
  };

  const discount = getDiscount();
  const lowestPrice = getLowestPrice();
  const imgSrc = product.imageUrl
    ? `http://localhost:8080/api${product.imageUrl}`
    : `https://via.placeholder.com/300x300/1a1a2e/ffd700?text=${encodeURIComponent(product.productName)}`;

  return (
    <Link to={`/products/${product.id}`} className="product-card card-hover">
      <div className="product-card__img-wrap">
        <img
          src={imgSrc}
          alt={product.productName}
          className="product-card__img"
          onError={e => { e.target.src = `https://via.placeholder.com/300x300/1a1a2e/ffd700?text=${encodeURIComponent(product.productName[0])}`; }}
        />
        <div className="product-card__badges">
          {discount && <span className="badge product-card__discount-badge">{discount}% OFF</span>}
          {product.featured && <span className="badge badge-gold product-card__featured-badge">⭐ Featured</span>}
        </div>
        <div className="product-card__overlay">
          <button
            className="product-card__quick-add"
            onClick={handleQuickAdd}
            disabled={adding}
          >
            {adding ? (
              <span className="product-card__adding">Adding...</span>
            ) : (
              <>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                Quick Add
              </>
            )}
          </button>
        </div>
        {/* Category pill */}
        <span className="product-card__category">{product.category}</span>
      </div>

      <div className="product-card__info">
        <h3 className="product-card__name">{product.productName}</h3>

        {/* Availability tags */}
        <div className="product-card__types">
          {product.pricePerPiece && <span className="product-card__type-tag">Per Piece</span>}
          {product.pricePerPacket && <span className="product-card__type-tag">Per Packet</span>}
          {product.pricePerBox && <span className="product-card__type-tag">Per Box</span>}
        </div>

        <div className="product-card__price-row">
          <div className="product-card__price">
            <span className="product-card__price-label">From</span>
            <span className="product-card__price-value">₹{lowestPrice?.toFixed(2)}</span>
          </div>
          <div className="product-card__rating">
            <span className="stars">{'★'.repeat(Math.round(product.averageRating || 4))}</span>
            <span className="product-card__review-count">({product.reviewCount || 0})</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
