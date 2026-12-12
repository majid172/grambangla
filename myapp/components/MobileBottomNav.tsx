'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import BroccoliLogo from '@/components/BroccoliLogo';
import { Store, ShoppingCart, Heart, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const emptySubscribe = () => () => {};

type NavItem = {
  key: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  href?: string;
  badge?: number;
  onClick?: () => void;
};

export default function MobileBottomNav() {
  const pathname = usePathname();
  const {
    cartCount,
    wishlistCount,
    isCartOpen,
    isWishlistOpen,
    isSearchOpen,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
  } = useCart();
  // Show badges only after hydration to avoid mismatches
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isHome = pathname === '/';
  const isShop =
    pathname.startsWith('/shop') ||
    pathname.startsWith('/categories') ||
    pathname.startsWith('/details') ||
    pathname.startsWith('/products');

  const items: NavItem[] = [
    {
      key: 'search',
      label: 'খুঁজুন',
      icon: Search,
      active: isSearchOpen,
      onClick: () => setIsSearchOpen(true),
    },
    { key: 'shop', label: 'শপ', href: '/shop', icon: Store, active: isShop },
    {
      key: 'cart',
      label: 'কার্ট',
      icon: ShoppingCart,
      active: isCartOpen,
      badge: cartCount,
      onClick: () => setIsCartOpen(true),
    },
    {
      key: 'wishlist',
      label: 'পছন্দের তালিকা',
      icon: Heart,
      active: isWishlistOpen,
      badge: wishlistCount,
      onClick: () => setIsWishlistOpen(true),
    },
  ];

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = item.active;
    const showBadge = item.badge !== undefined && mounted && item.badge > 0;

    const content = (
      <>
        <Icon
          className={active ? 'w-6 h-6' : 'w-[22px] h-[22px]'}
          strokeWidth={active ? 2.25 : 2}
        />
        {showBadge && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5B83F] text-[#244C32] text-[10px] font-black flex items-center justify-center ring-2 ring-[#FAF8F0] shadow-sm">
            {item.badge}
          </span>
        )}
      </>
    );

    const className = `relative flex h-11 w-11 items-center justify-center rounded-[15px] transition-all duration-300 active:scale-90 ${
      active
        ? 'bg-[#244C32] text-[#FAF8F0] shadow-lg shadow-[#244C32]/30'
        : 'text-[#252B25]/45 hover:text-[#244C32]'
    }`;

    return item.href ? (
      <Link
        key={item.key}
        href={item.href}
        aria-label={item.label}
        aria-current={active ? 'page' : undefined}
        title={item.label}
        className={className}
      >
        {content}
      </Link>
    ) : (
      <button
        key={item.key}
        type="button"
        onClick={item.onClick}
        aria-label={item.label}
        title={item.label}
        aria-haspopup="dialog"
        aria-expanded={active}
        className={className}
      >
        {content}
      </button>
    );
  };

  // Brand logo in the middle of the bar — doubles as the home button
  const logoButton = (
    <Link
      key="logo"
      href="/"
      aria-label="হোম"
      aria-current={isHome ? 'page' : undefined}
      title="হোম"
      className="relative flex h-12 w-12 shrink-0 items-center justify-center transition-transform duration-300 active:scale-90"
    >
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF8F0] shadow-[0_3px_12px_rgba(36,76,50,0.28)] ring-2 transition-all duration-300 ${
          isHome ? 'ring-[#E5B83F]' : 'ring-[#244C32]/20'
        }`}
      >
        <BroccoliLogo className="h-8 w-8" />
      </span>
    </Link>
  );

  return (
    <nav
      aria-label="মোবাইল নেভিগেশন"
      className="fixed inset-x-0 bottom-0 z-40 md:hidden"
    >
      <div className="border-t border-[#244C32]/10 bg-[#FAF8F0] shadow-[0_-8px_24px_rgba(36,76,50,0.08)]">
        <div
          className="mx-auto grid max-w-md grid-cols-5 items-center place-items-center px-2"
          style={{
            height: 'calc(4rem + env(safe-area-inset-bottom))',
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {renderItem(items[0])}
          {renderItem(items[1])}
          {logoButton}
          {renderItem(items[2])}
          {renderItem(items[3])}
        </div>
      </div>
    </nav>
  );
}
