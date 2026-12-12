'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useSettings } from '@/context/SettingsContext';
import BroccoliLogo from '@/components/BroccoliLogo';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  PhoneCall,
  Truck,
  ShieldCheck,
  Sparkles,
  ChevronRight
} from 'lucide-react';

const emptySubscribe = () => () => {};

export default function Navbar() {
  const { settings } = useSettings();
  const {
    cartCount,
    wishlistCount,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen
  } = useCart();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Render cart/wishlist badges only after hydration (avoids mismatches)
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close the mobile drawer as soon as the layout switches to the tablet header
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  const navLinks = [
    { name: 'হোম', href: '/' },
    { name: 'শপ', href: '/shop' },
    { name: 'ক্যাটাগরি', href: '/categories' },
    { name: `কেন ${settings.storeName || 'Broccoli'}`, href: '/#why-us' },
    { name: 'গ্রাহক মতামত', href: '/#reviews', wideOnly: true },
    { name: 'যোগাযোগ', href: '/contact', wideOnly: true },
  ];

  return (
    <header className="hidden w-full sticky top-0 z-40 transition-all duration-300 md:block">
      {/* Top Announcement Bar */}
      <div className="bg-[#244C32] text-[#FAF8F0] text-[11px] sm:text-xs py-2 px-4 border-b border-[#E5B83F]/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5 sm:gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 font-medium min-w-0 max-w-full">
            <span className="inline-flex items-center gap-1 bg-[#E5B83F] text-[#244C32] px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0">
              <Sparkles className="w-3 h-3" /> অফার
            </span>
            <span className="truncate">{settings.announcementText || 'কুপন BROCCOLI10 দিয়ে পান যেকোনো অর্ডারে ১০% ছাড়!'}</span>
          </div>

          <div className="hidden md:flex items-center gap-5 text-gray-200 shrink-0">
            <span className="flex items-center gap-1.5 hover:text-[#E5B83F] transition-colors">
              <Truck className="w-3.5 h-3.5 text-[#E5B83F]" /> সারা বাংলাদেশে হোম ডেলিভারি
            </span>
            <span className="hidden lg:flex items-center gap-1.5 hover:text-[#E5B83F] transition-colors">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E5B83F]" /> ১০০% খাঁটি পণ্যের নিশ্চয়তা
            </span>
            <a
              href={`tel:${settings.hotline || '01700-123456'}`}
              className="flex items-center gap-1.5 font-semibold text-[#E5B83F] hover:underline"
            >
              <PhoneCall className="w-3.5 h-3.5" /> {settings.hotline || '01700-123456'}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav
        className={`w-full transition-all duration-300 ${isScrolled
          ? 'bg-[#FAF8F0]/95 backdrop-blur-md shadow-md py-2.5 sm:py-3 border-b border-[#244C32]/10'
          : 'bg-[#FAF8F0] py-3 sm:py-4 border-b border-[#244C32]/5'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            {/* Logo (compact on phones so the action icons always fit) */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              <BroccoliLogo className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 ring-2 ring-[#244C32]/20 shadow-md group-hover:scale-105 transition-transform duration-300" />
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-extrabold text-lg sm:text-xl lg:text-2xl tracking-tight text-[#244C32] truncate">
                    {settings.storeName || 'Broccoli'}
                  </span>
                  <span className="hidden sm:inline-block text-[11px] bg-[#E5B83F]/30 text-[#244C32] font-bold px-1.5 py-0.5 rounded shrink-0">
                    অর্গানিক
                  </span>
                </div>
                <span className="hidden sm:block text-[11px] text-[#252B25]/80 font-medium tracking-wide truncate">
                  খাঁটি ও সতেজ প্রাকৃতিক খাবার
                </span>
              </div>
            </Link>

            {/* Tablet / Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-3 lg:gap-4 xl:gap-7 shrink-0">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-semibold text-[#252B25] hover:text-[#244C32] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#E5B83F] hover:after:w-full after:transition-all after:duration-300 ${link.wideOnly ? 'hidden xl:inline-block' : ''
                    }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 shrink-0">
              {/* Search Button */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 sm:p-2.5 rounded-full hover:bg-[#244C32]/10 text-[#244C32] transition-colors"
                title="পণ্য খুঁজুন"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist Button (hidden on the smallest screens, available in the menu) */}
              <button
                onClick={() => setIsWishlistOpen(true)}
                className="hidden sm:inline-flex relative p-2 sm:p-2.5 rounded-full hover:bg-[#244C32]/10 text-[#244C32] transition-colors"
                title="পছন্দের তালিকা"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {mounted && wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#E5B83F] text-[#244C32] text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* User Account / Admin Button */}
              <Link
                href="/admin"
                className="hidden md:inline-flex p-2 sm:p-2.5 rounded-full hover:bg-[#244C32]/10 text-[#244C32] transition-colors"
                title="অ্যাডমিন প্যানেল / একাউন্ট"
                aria-label="Admin and Account"
              >
                <User className="w-5 h-5" />
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 sm:p-2.5 rounded-full bg-[#244C32]/10 hover:bg-[#244C32] text-[#244C32] hover:text-[#FAF8F0] transition-all duration-300"
                title="শপিং ব্যাগ"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {mounted && cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#E5B83F] text-[#244C32] text-xs font-black rounded-full flex items-center justify-center shadow-md animate-pulse">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Prominent Shop Now CTA */}
              <Link
                href="/shop"
                className="hidden lg:inline-flex items-center gap-1.5 bg-[#244C32] hover:bg-[#1A3824] text-[#FAF8F0] px-4 py-2 rounded-xl text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>অর্ডার করুন</span>
                <ChevronRight className="w-4 h-4 text-[#E5B83F]" />
              </Link>

              {/* Mobile Menu Hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl hover:bg-[#244C32]/10 text-[#244C32] transition-colors"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Slide-down Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#FAF8F0] border-t border-[#244C32]/10 px-4 pt-3 pb-6 shadow-xl animate-fadeIn">
            <div className="space-y-1 py-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={closeMenu}
                  className="block px-3 py-2.5 rounded-xl text-base font-semibold text-[#252B25] hover:bg-[#244C32]/10 hover:text-[#244C32] transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  closeMenu();
                  setIsWishlistOpen(true);
                }}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#244C32]/15 text-sm font-semibold text-[#244C32] hover:bg-[#244C32]/10 transition-colors"
              >
                <Heart className="w-4 h-4" />
                <span>পছন্দ{mounted && wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
              </button>
              <Link
                href="/admin"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#244C32]/15 text-sm font-semibold text-[#244C32] hover:bg-[#244C32]/10 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>একাউন্ট</span>
              </Link>
            </div>

            <div className="mt-4 pt-4 border-t border-[#244C32]/10 flex flex-col gap-3">
              <Link
                href="/shop"
                onClick={closeMenu}
                className="w-full text-center bg-[#244C32] text-[#FAF8F0] py-3 rounded-xl font-bold shadow-md flex items-center justify-center gap-2"
              >
                <span>সব পণ্য দেখুন</span>
                <ChevronRight className="w-4 h-4 text-[#E5B83F]" />
              </Link>
              <div className="text-center text-xs text-gray-500">
                জরুরি প্রয়োজনে কল করুন: <a href={`tel:${settings.hotline || '01312617206'}`} className="text-[#244C32] font-bold">{settings.hotline || '01312617206'}</a>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
