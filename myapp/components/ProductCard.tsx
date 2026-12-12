'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { 
  Star, 
  Heart, 
  Eye, 
  ShoppingBag, 
  MapPin, 
  Check, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    setIsCheckoutOpen,
    cart
  } = useCart();

  const isFavorited = isInWishlist(product.id);
  const cartItem = cart.find(item => item.product.id === product.id);
  const inCartQuantity = cartItem ? cartItem.quantity : 0;

  const handleQuickBuy = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    setIsCheckoutOpen(true);
  };

  const isOutOfStock = !product.inStock || (product.stockCount ?? 0) <= 0;
  const savings = product.originalPrice ? product.originalPrice - product.price : 0;

  return (
    <div className="group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs hover:shadow-2xl transition-all duration-300 border border-[#244C32]/12 flex flex-col justify-between transform hover:-translate-y-1 relative">
      
      {/* Top Image Container */}
      <div className="relative h-44 sm:h-56 lg:h-64 overflow-hidden bg-[#F5F2E9]">
        <Link href={`/details/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.nameBn}
            className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
          />

          {/* Soft Organic Shadow */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 opacity-70 group-hover:opacity-50 transition-opacity"></div>
        </Link>

        {/* Badge - Top Left */}
        {product.badge && (
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-[#E5B83F] text-[#244C32] text-[10px] sm:text-[11px] font-black px-2 sm:px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 pointer-events-none">
            <Sparkles className="w-3 h-3" />
            <span>{product.badge}</span>
          </div>
        )}

        {/* Discount Savings Tag */}
        {savings > 0 && (
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-[#244C32] text-[#FAF8F0] text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-lg shadow-sm pointer-events-none">
            ৳{savings} সাশ্রয় ({product.discountPercent}%)
          </div>
        )}

        {/* Floating Actions - Top Right */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5 sm:gap-2 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
              isFavorited
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 text-gray-700 hover:text-rose-500 hover:bg-white'
            }`}
            title="পছন্দের তালিকায় রাখুন"
            aria-label="Wishlist"
          >
            <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>

          {/* Direct Link to Details (No Popup!) */}
          <Link
            href={`/details/${product.slug}`}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 text-gray-700 hover:text-[#244C32] hover:bg-white flex items-center justify-center transition-all duration-300 shadow-md opacity-90 group-hover:opacity-100"
            title="বিস্তারিত দেখুন"
            aria-label="View Details"
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        {/* Regional Origin Pill */}
        <div className="hidden sm:flex absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full items-center gap-1 pointer-events-none">
          <MapPin className="w-3 h-3 text-[#E5B83F]" />
          <span>{product.sourceLocation}</span>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating & Packaging Unit */}
          <div className="flex items-center justify-between gap-1 mb-1.5 sm:mb-2">
            <div className="flex items-center gap-1 text-[11px] sm:text-xs shrink-0">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#E5B83F] text-[#E5B83F]" />
              <span className="font-black text-[#244C32]">{product.rating}</span>
              <span className="hidden sm:inline text-gray-400">({product.reviewCount})</span>
            </div>
            <span
              title={product.unit}
              className="min-w-0 truncate max-w-[58%] text-[10px] sm:text-[11px] font-bold text-[#8B6E1A] bg-[#E5B83F]/20 px-1.5 sm:px-2.5 py-0.5 rounded-md"
            >
              {product.unit}
            </span>
          </div>

          {/* Bengali Title linked to /details/[slug] */}
          <h3 className="font-extrabold text-sm sm:text-base lg:text-lg text-[#244C32] hover:text-[#8B6E1A] transition-colors leading-snug line-clamp-2">
            <Link href={`/details/${product.slug}`}>
              {product.nameBn}
            </Link>
          </h3>

          <p className="text-[10px] sm:text-[11px] text-gray-500 mt-0.5 line-clamp-1 font-medium">
            {product.nameEn}
          </p>

          <p className="hidden sm:block text-xs text-gray-600 mt-2 line-clamp-2 leading-relaxed">
            {product.shortDescBn}
          </p>
        </div>

        {/* Pricing & Double Action (Add to cart & Direct Order) */}
        <div className="mt-3 sm:mt-5 pt-3 sm:pt-4 border-t border-gray-100 space-y-2 sm:space-y-3">
          
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-lg sm:text-2xl font-black text-[#244C32]">
                ৳{product.price}
              </span>
              {product.originalPrice && (
                <span className="text-[10px] sm:text-xs text-gray-400 line-through">
                  ৳{product.originalPrice}
                </span>
              )}
            </div>
            {isOutOfStock ? (
              <span className="text-[10px] sm:text-[11px] text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 whitespace-nowrap">
                স্টক শেষ
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 whitespace-nowrap">
                স্টকে আছে ({product.stockCount}টি)
              </span>
            )}
          </div>

          {/* Action Buttons: Add to Cart & Quick Order */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
            <button
              onClick={() => addToCart(product, 1)}
              disabled={isOutOfStock}
              className={`h-8 sm:h-9 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all border ${
                isOutOfStock
                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                  : inCartQuantity > 0
                  ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 shadow-2xs cursor-pointer'
                  : 'bg-white hover:bg-gray-50 text-[#244C32] border-gray-300 hover:border-gray-400 shadow-2xs active:bg-gray-100 cursor-pointer'
              }`}
            >
              {inCartQuantity > 0 ? (
                <>
                  <Check className="w-3.5 h-3.5 text-amber-700" />
                  <span>কার্টে ({inCartQuantity})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5 text-[#244C32]" />
                  <span>কার্টে নিন</span>
                </>
              )}
            </button>

            <button
              onClick={handleQuickBuy}
              disabled={isOutOfStock}
              className={`h-8 sm:h-9 px-2 border rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                isOutOfStock
                  ? 'bg-gray-200 text-gray-400 border-gray-200 cursor-not-allowed'
                  : 'bg-[#244C32] hover:bg-[#1B3B26] active:bg-[#142C1D] text-white border-[#1B3B26] shadow-2xs hover:shadow-xs active:scale-[0.98] cursor-pointer'
              }`}
            >
              <span>{isOutOfStock ? 'স্টক নেই' : 'সরাসরি কিনুন'}</span>
              {!isOutOfStock && <ArrowRight className="w-3.5 h-3.5 text-[#E5B83F]" />}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
