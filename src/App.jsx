import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext.jsx";
import SmoothScroll from "./components/SmoothScroll.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import SearchModal from "./components/SearchModal.jsx";
import QuickViewModal from "./components/QuickViewModal.jsx";

import HomePage from "./pages/HomePage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import CollectionsPage from "./pages/CollectionsPage.jsx";
import CollectionDetailPage from "./pages/CollectionDetailPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import FaqPage from "./pages/FaqPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import TrackPage from "./pages/TrackPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import PolicyPage from "./pages/PolicyPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <SmoothScroll />
        <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/collections/:slug" element={<CollectionDetailPage />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/track" element={<TrackPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/policies/:type" element={<PolicyPage />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <QuickViewModal />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}
