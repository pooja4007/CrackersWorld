import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './index.css';

import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import HomePage from './components/Pages/HomePage';
import ProductsPage from './components/Pages/ProductsPage';
import ProductDetailPage from './components/Pages/ProductDetailPage';
import CartPage from './components/Pages/CartPage';
import { LoginPage } from './components/Pages/LoginPage';
import { RegisterPage } from './components/Pages/LoginPage';
import AboutPage from './components/Pages/AboutPage';
import QuickPurchasePage from './components/Pages/QuickPurchasePage';
import { CheckoutPage, OrderSuccessPage, ProfilePage } from './components/Pages/CheckoutPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-success" element={<OrderSuccessPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/quick-purchase" element={<QuickPurchasePage />} />
              </Routes>
            </main>
            <Footer />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background: '#1a1a2e', color: '#f8f9fa', border: '1px solid rgba(255,215,0,0.2)', fontFamily: 'DM Sans, sans-serif' },
              success: { iconTheme: { primary: '#ffd700', secondary: '#0a0a0a' } },
              error: { iconTheme: { primary: '#e63946', secondary: '#fff' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
