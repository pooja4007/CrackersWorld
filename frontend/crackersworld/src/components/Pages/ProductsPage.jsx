import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../../services/api';
import ProductCard from '../Product/ProductCard';
import './ProductsPage.css';

const SORT_OPTIONS = [
  { value: 'createdAt,desc',      label: 'Newest' },
  { value: 'pricePerPiece,asc',   label: 'Price ↑' },
  { value: 'pricePerPiece,desc',  label: 'Price ↓' },
  { value: 'averageRating,desc',  label: 'Top Rated' },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts]         = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [loadingMore, setLoadingMore]   = useState(false);
  const [page, setPage]                 = useState(0);
  const [hasMore, setHasMore]           = useState(true);
  const [total, setTotal]               = useState(0);
  const loaderRef                       = useRef(null);
  const prevFilters                     = useRef('');

  const keyword  = searchParams.get('search')   || '';
  const category = searchParams.get('category') || '';
  const sort     = searchParams.get('sort')      || 'createdAt,desc';
  const [sortBy, direction] = sort.split(',');

  // Load categories once
  useEffect(() => {
    productAPI.getCategories().then(r => setCategories(r.data.data || []));
  }, []);

  // Reset on filter/sort change
  useEffect(() => {
    const key = `${keyword}|${category}|${sort}`;
    if (key === prevFilters.current) return;
    prevFilters.current = key;
    setProducts([]);
    setPage(0);
    setHasMore(true);
  }, [keyword, category, sort]);

  const fetchProducts = useCallback(async (pageNum) => {
    if (pageNum === 0) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = { page: pageNum, size: 20, sortBy, direction };
      let res;
      if (keyword)       res = await productAPI.search(keyword, params);
      else if (category) res = await productAPI.getByCategory(category, params);
      else               res = await productAPI.getAll(params);

      const data     = res.data.data;
      const newItems = data.content || [];
      setTotal(data.totalElements || 0);
      setProducts(prev => pageNum === 0 ? newItems : [...prev, ...newItems]);
      setHasMore(pageNum < (data.totalPages || 1) - 1);
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [keyword, category, sortBy, direction]);

  // Re-fetch when page changes
  useEffect(() => { fetchProducts(page); }, [page, fetchProducts]);

  // Infinite scroll
  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loadingMore && !loading) {
          setPage(p => p + 1);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading]);

  const setParam = (key, value) => {
    const params = Object.fromEntries(searchParams);
    if (value) params[key] = value; else delete params[key];
    delete params.page;
    setSearchParams(params);
  };

  const clearFilters = () => setSearchParams({});

  return (
    <div className="pp" style={{ paddingTop: 'var(--nav-height)' }}>

      {/* ── TOP HEADER ── */}
      <div className="pp__header">
        <div className="container pp__header-inner">
          <div className="pp__title-wrap">
            <h1 className="pp__title">
              {category ? category : keyword ? <>Results for "<span>{keyword}</span>"</> : 'All Products'}
            </h1>
            <p className="pp__count">{loading ? 'Loading…' : `${total.toLocaleString()} products`}</p>
          </div>

          {/* Sort + search */}
          <div className="pp__controls">
            <form
              className="pp__search-form"
              onSubmit={e => { e.preventDefault(); setParam('search', e.target.q.value.trim()); }}
            >
              <input
                name="q"
                defaultValue={keyword}
                placeholder="Search…"
                className="pp__search-input"
              />
              <button type="submit" className="pp__search-btn">🔍</button>
            </form>

            <select
              className="pp__sort"
              value={sort}
              onChange={e => setParam('sort', e.target.value)}
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* ── CATEGORY TABS ── */}
        <div className="pp__cats-wrap">
          <div className="container">
            <div className="pp__cats">
              <button
                className={`pp__cat ${!category ? 'pp__cat--active' : ''}`}
                onClick={() => setParam('category', '')}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`pp__cat ${category === cat ? 'pp__cat--active' : ''}`}
                  onClick={() => setParam('category', cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {(keyword || category) && (
          <div className="container">
            <div className="pp__chips">
              {keyword && (
                <span className="pp__chip">
                  Search: "{keyword}"
                  <button onClick={() => setParam('search', '')}>×</button>
                </span>
              )}
              {category && (
                <span className="pp__chip">
                  {category}
                  <button onClick={() => setParam('category', '')}>×</button>
                </span>
              )}
              <button className="pp__chip-clear" onClick={clearFilters}>Clear all</button>
            </div>
          </div>
        )}
      </div>

      {/* ── PRODUCT GRID ── */}
      <div className="container pp__content">
        {loading ? (
          <div className="pp__grid">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="pp__skeleton" style={{ animationDelay: `${i * 0.03}s` }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="pp__empty">
            <span>🔍</span>
            <h3>No products found</h3>
            <p>Try a different category or search term</p>
            <button className="btn-primary" onClick={clearFilters}>Browse All</button>
          </div>
        ) : (
          <>
            <div className="pp__grid">
              {products.map((p, i) => (
                <div
                  key={`${p.id}-${i}`}
                  className="pp__card-wrap"
                  style={{ animationDelay: `${(i % 20) * 0.03}s` }}
                >
                  <ProductCard product={p} />
                </div>
              ))}
              {loadingMore && Array.from({ length: 5 }).map((_, i) => (
                <div key={`sk-${i}`} className="pp__skeleton" />
              ))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loaderRef} className="pp__scroll-trigger">
              {loadingMore && (
                <div className="pp__loading-dots">
                  <span /><span /><span />
                </div>
              )}
              {!hasMore && products.length > 0 && (
                <div className="pp__end-msg">🎆 You've seen all {total.toLocaleString()} products!</div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}