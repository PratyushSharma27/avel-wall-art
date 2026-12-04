import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const emptyCart = {
  items: [],
  item_count: 0,
  subtotal_inr: 0,
  shipping_inr: 0,
  total_inr: 0,
};

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(emptyCart);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { credentials: "include" });
      if (res.ok) {
        setCart(await res.json());
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(data.productIds || []);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshCart();
    refreshWishlist();
  }, [refreshUser, refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (productId, variantId, quantity = 1, openDrawer = true) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, variantId, quantity }),
        });
        if (!res.ok) {
          showToast("Could not add artwork to bag.");
          return false;
        }
        setCart(await res.json());
        if (openDrawer) {
          setIsCartOpen(true);
        } else {
          showToast("Added to your bag");
        }
        return true;
      } catch {
        showToast("Network error while adding to bag.");
        return false;
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(async (itemId, quantity) => {
    const res = await fetch("/api/cart", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    if (res.ok) setCart(await res.json());
  }, []);

  const removeCartItem = useCallback(async (itemId) => {
    const res = await fetch(`/api/cart?itemId=${itemId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) setCart(await res.json());
  }, []);

  const toggleWishlist = useCallback(
    async (productId) => {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(data.productIds || []);
        showToast(data.saved ? "Saved to your wishlist" : "Removed from wishlist");
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    await refreshCart();
    await refreshWishlist();
    showToast("Signed out of your account");
  }, [refreshCart, refreshWishlist, showToast]);

  return (
    <StoreContext.Provider
      value={{
        user,
        cart,
        wishlistIds,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        showToast,
        refreshUser,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        toggleWishlist,
        logout,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-charcoal text-ivory border border-champagne/40 px-5 py-3.5 text-xs uppercase tracking-[0.16em] shadow-xl animate-editorial"
        >
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
