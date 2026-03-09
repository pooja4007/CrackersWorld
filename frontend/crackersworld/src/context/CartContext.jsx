import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const GUEST_CART_KEY = 'cw_guest_cart';

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
  const [loading, setLoading] = useState(false);

  const isLoggedIn = () => !!localStorage.getItem('cw_token');

  // ---- Guest cart helpers ----
  const getGuestCart = () => {
    try { return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || { items: [], totalItems: 0, totalPrice: 0 }; }
    catch { return { items: [], totalItems: 0, totalPrice: 0 }; }
  };

  const saveGuestCart = (cartData) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cartData));
    setCart(cartData);
  };

  const computeGuestTotals = (items) => ({
    items,
    totalItems: items.reduce((s, i) => s + i.quantity, 0),
    totalPrice: items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
  });

  // ---- Load cart on mount ----
  useEffect(() => {
    if (isLoggedIn()) fetchDbCart();
    else setCart(getGuestCart());
  }, []);

  const fetchDbCart = async () => {
    try {
      setLoading(true);
      const res = await api.get('/cart');
      setCart(res.data.data);
    } catch (e) {
      // silent
    } finally { setLoading(false); }
  };

  // ---- Called by AuthContext after login ----
  const mergeAndLoad = useCallback(async () => {
    const guestCart = getGuestCart();
    if (guestCart.items?.length > 0) {
      try {
        await api.post('/cart/merge', { items: guestCart.items });
        localStorage.removeItem(GUEST_CART_KEY);
        toast.success(`${guestCart.items.length} item(s) moved from guest cart`);
      } catch (e) { /* silent */ }
    }
    await fetchDbCart();
  }, []);

  // ---- Add to cart ----
  const addToCart = async (product, quantity, quantityType) => {
    const unitPrice = getPriceForType(product, quantityType);
    if (!unitPrice) { toast.error('This product is not available in that quantity type'); return; }

    if (isLoggedIn()) {
      try {
        setLoading(true);
        const res = await api.post('/cart/add', { productId: product.id, quantity, quantityType });
        setCart(res.data.data);
        toast.success('Added to cart! 🎇');
      } catch (e) {
        toast.error(e.response?.data?.message || 'Failed to add to cart');
      } finally { setLoading(false); }
    } else {
      // Guest: update localStorage
      const gc = getGuestCart();
      const existing = gc.items.find(i => i.productId === product.id && i.quantityType === quantityType);
      let newItems;
      if (existing) {
        newItems = gc.items.map(i =>
          i.productId === product.id && i.quantityType === quantityType
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      } else {
        newItems = [...gc.items, {
          id: Date.now(),
          productId: product.id,
          productName: product.productName,
          productImage: product.imageUrl,
          quantity,
          quantityType,
          unitPrice,
          subtotal: unitPrice * quantity,
        }];
      }
      saveGuestCart(computeGuestTotals(newItems));
      toast.success('Added to cart! 🎇');
    }
  };

  // ---- Update quantity ----
  const updateQuantity = async (cartItemId, quantity) => {
    if (isLoggedIn()) {
      try {
        const res = await api.put(`/cart/update/${cartItemId}?quantity=${quantity}`);
        setCart(res.data.data);
      } catch (e) { toast.error('Update failed'); }
    } else {
      const gc = getGuestCart();
      const newItems = quantity <= 0
        ? gc.items.filter(i => i.id !== cartItemId)
        : gc.items.map(i => i.id === cartItemId ? { ...i, quantity, subtotal: i.unitPrice * quantity } : i);
      saveGuestCart(computeGuestTotals(newItems));
    }
  };

  // ---- Remove item ----
  const removeItem = async (cartItemId) => {
    if (isLoggedIn()) {
      try {
        const res = await api.delete(`/cart/remove/${cartItemId}`);
        setCart(res.data.data);
        toast.success('Item removed');
      } catch (e) { toast.error('Failed to remove item'); }
    } else {
      const gc = getGuestCart();
      saveGuestCart(computeGuestTotals(gc.items.filter(i => i.id !== cartItemId)));
      toast.success('Item removed');
    }
  };

  // ---- Clear cart ----
  const clearCart = async () => {
    if (isLoggedIn()) {
      await api.delete('/cart/clear');
    }
    localStorage.removeItem(GUEST_CART_KEY);
    setCart({ items: [], totalItems: 0, totalPrice: 0 });
  };

  const getPriceForType = (product, type) => {
    if (type === 'BOX') return product.pricePerBox;
    if (type === 'PIECE') return product.pricePerPiece;
    if (type === 'PACKET') return product.pricePerPacket;
    return null;
  };

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeItem, clearCart, fetchDbCart, mergeAndLoad }}>
      {children}
    </CartContext.Provider>
  );
}
