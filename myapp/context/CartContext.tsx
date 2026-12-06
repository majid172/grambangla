'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, OrderDetails } from '@/types';
import { trackAddToCart } from '@/lib/fpixel';
import { triggerTopProgress } from '@/components/TopProgressBar';
import { api } from '@/lib/api';

interface CartContextType {
  cart: CartItem[];
  wishlist: Product[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  cartCount: number;
  cartTotal: number;
  wishlistCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  selectedQuickViewProduct: Product | null;
  setSelectedQuickViewProduct: (product: Product | null) => void;
  selectedDetailProduct: Product | null;
  setSelectedDetailProduct: (product: Product | null) => void;
  policyModal: string | null;
  setPolicyModal: (policy: string | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  completedOrder: OrderDetails | null;
  setCompletedOrder: (order: OrderDetails | null) => void;
  appliedCoupon: { code: string; discountPercent: number } | null;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  discountAmount: number;
  finalTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState<Product | null>(null);
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<Product | null>(null);
  const [policyModal, setPolicyModal] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderDetails | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number } | null>(null);

  // Load from localStorage if present
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('gb_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem('gb_wishlist');
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // ignore
    }
  }, []);

  // Save changes
  useEffect(() => {
    try {
      localStorage.setItem('gb_cart', JSON.stringify(cart));
    } catch { }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('gb_wishlist', JSON.stringify(wishlist));
    } catch { }
  }, [wishlist]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const addToCart = (product: Product, quantity = 1) => {
    const availableStock = Number(product.stockCount ?? 0);
    if (!product.inStock || availableStock <= 0) {
      showToast(`দুঃখিত, "${product.nameBn}" বর্তমানে স্টকে নেই!`);
      return;
    }

    const existing = cart.find((item) => item.product.id === product.id);
    const currentQty = existing ? existing.quantity : 0;
    const desiredQty = currentQty + quantity;
    if (desiredQty > availableStock) {
      showToast(`সর্বোচ্চ ${availableStock}টি "${product.nameBn}" স্টকে রয়েছে!`);
      if (currentQty >= availableStock) return;
    }

    triggerTopProgress(400);
    // Meta Pixel Event
    trackAddToCart({
      id: product.id,
      name: product.nameBn,
      category: product.category,
      price: product.price,
      quantity,
    });

    setCart((prev) => {
      const ex = prev.find((item) => item.product.id === product.id);
      if (ex) {
        const capped = Math.min(availableStock, ex.quantity + quantity);
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: capped }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(availableStock, quantity) }];
    });
    showToast(`"${product.nameBn}" কার্টে যুক্ত করা হয়েছে!`);
  };

  const removeFromCart = (productId: string) => {
    triggerTopProgress(350);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('পণ্যটি কার্ট থেকে সরানো হয়েছে');
  };

  const updateQuantity = (productId: string, quantity: number) => {
    triggerTopProgress(300);
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) return item;
        const maxStock = Number(item.product.stockCount ?? 0);
        if (maxStock > 0 && quantity > maxStock) {
          showToast(`সর্বোচ্চ ${maxStock}টি স্টকে রয়েছে!`);
          return { ...item, quantity: maxStock };
        }
        return { ...item, quantity };
      })
    );
  };

  const clearCart = () => {
    triggerTopProgress(350);
    setCart([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (product: Product) => {
    triggerTopProgress(350);
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        showToast(`"${product.nameBn}" পছন্দের তালিকা থেকে সরানো হয়েছে`);
        return prev.filter((item) => item.id !== product.id);
      } else {
        showToast(`"${product.nameBn}" পছন্দের তালিকায় যুক্ত করা হয়েছে ❤️`);
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item.id === productId);
  };

  const applyCoupon = async (code: string) => {
    triggerTopProgress(400);
    const cleaned = code.trim().toUpperCase();

    // Check with dynamic DB via api
    const res = await api.coupons.apply(cleaned, cartTotal);
    if (res.success && res.discountPercent) {
      setAppliedCoupon({ code: cleaned, discountPercent: res.discountPercent });
      showToast(res.message);
      return true;
    } else {
      showToast(res.message);
      return false;
    }
  };

  const removeCoupon = () => {
    triggerTopProgress(300);
    setAppliedCoupon(null);
    showToast('কুপন কোড বাতিল করা হয়েছে');
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const wishlistCount = wishlist.length;

  const discountAmount = appliedCoupon ? Math.round((cartTotal * appliedCoupon.discountPercent) / 100) : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartCount,
        cartTotal,
        wishlistCount,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAuthOpen,
        setIsAuthOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        selectedQuickViewProduct,
        setSelectedQuickViewProduct,
        selectedDetailProduct,
        setSelectedDetailProduct,
        policyModal,
        setPolicyModal,
        toastMessage,
        showToast,
        completedOrder,
        setCompletedOrder,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        discountAmount,
        finalTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

