'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useSettings } from '@/context/SettingsContext';
import { OrderDetails } from '@/types';
import { trackPurchase } from '@/lib/fpixel';
import { triggerTopProgress } from '@/components/TopProgressBar';
import { api } from '@/lib/api';
import { 
  X, 
  Truck, 
  CreditCard, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  User, 
  CheckCircle2, 
  ShoppingBag,
  Lock,
  ArrowRight
} from 'lucide-react';

export default function CheckoutModal() {
  const { 
    cart, 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cartTotal, 
    discountAmount, 
    finalTotal, 
    appliedCoupon, 
    clearCart, 
    setCompletedOrder 
  } = useCart();

  const { settings } = useSettings();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [cityArea, setCityArea] = useState<'dhaka' | 'outside'>('dhaka');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bkash' | 'nagad'>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCheckoutOpen) return null;

  // Dynamic delivery fee from Database
  const freeThreshold = settings.freeShippingThreshold || 2000;
  const dhakaFee = settings.deliveryDhaka || 70;
  const outsideFee = settings.deliveryOutside || 130;
  const deliveryFee = cartTotal >= freeThreshold ? 0 : (cityArea === 'dhaka' ? dhakaFee : outsideFee);
  const grandTotal = finalTotal + deliveryFee;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address) return;

    setIsSubmitting(true);
    triggerTopProgress(900);

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newOrder: OrderDetails = {
      orderId: `BR-2026-${randomNum}`,
      customerName: name,
      phone,
      email: email || 'তথ্য দেওয়া হয়নি',
      address,
      city: cityArea === 'dhaka' ? 'ঢাকা মেট্রো' : 'ঢাকার বাইরে',
      deliveryMethod: 'regular',
      paymentMethod,
      items: [...cart],
      subtotal: cartTotal,
      deliveryFee,
      discount: discountAmount,
      total: grandTotal,
      status: 'Confirmed',
      orderDate: new Date().toLocaleDateString('bn-BD', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };

    // Save to Database (Supabase & Express Backend)
    try {
      await api.orders.create(newOrder);
    } catch (err) {
      console.warn('Order DB save error:', err);
    }

    // Meta Pixel: Track completed purchase
    trackPurchase({
      orderId: newOrder.orderId,
      items: cart.map((i) => ({
        id: i.product.id,
        price: i.product.price,
        quantity: i.quantity,
      })),
      total: grandTotal,
    });

    clearCart();
    setCompletedOrder(newOrder);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('gb:order-completed'));
    }
    setIsSubmitting(false);
    setIsCheckoutOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="relative bg-white rounded-lg max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-200">
        
        {/* Sticky Header */}
        <div className="sticky top-0 bg-white p-4 sm:p-5 border-b border-gray-200 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#244C32] text-white flex items-center justify-center font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#244C32]">চেকআউট ও ডেলিভারি তথ্য</h3>
              <p className="text-xs text-gray-500">ক্যাশ অন ডেলিভারি অথবা অনলাইন পেমেন্টে অর্ডার করুন</p>
            </div>
          </div>

          <button
            onClick={() => setIsCheckoutOpen(false)}
            className="w-8 h-8 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Checkout Form & Summary Grid */}
        <form onSubmit={handleSubmitOrder} className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Form: 7 cols */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Step 1: Customer Details */}
            <div className="bg-gray-50/70 p-4 sm:p-5 rounded-lg border border-gray-200 space-y-4">
              <h4 className="font-bold text-sm text-[#244C32] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#244C32] text-white text-xs flex items-center justify-center font-bold">১</span>
                <span>আপনার তথ্য</span>
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    আপনার পূর্ণ নাম <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: মোঃ রফিকুল ইসলাম"
                    className="w-full text-xs sm:text-sm bg-white border border-gray-300 rounded-md px-3.5 py-2.5 focus:outline-none focus:border-[#244C32] focus:ring-1 focus:ring-[#244C32] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      মোবাইল নম্বর <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full text-xs sm:text-sm bg-white border border-gray-300 rounded-md px-3.5 py-2.5 focus:outline-none focus:border-[#244C32] focus:ring-1 focus:ring-[#244C32] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      ইমেইল অ্যাড্রেস (ঐচ্ছিক)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full text-xs sm:text-sm bg-white border border-gray-300 rounded-md px-3.5 py-2.5 focus:outline-none focus:border-[#244C32] focus:ring-1 focus:ring-[#244C32] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    সম্পূর্ণ ডেলিভারি ঠিকানা <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="বাসা নং, রোড নং, এলাকা, থানা ও জেলা উল্লেখ করুন..."
                    className="w-full text-xs sm:text-sm bg-white border border-gray-300 rounded-md px-3.5 py-2 focus:outline-none focus:border-[#244C32] focus:ring-1 focus:ring-[#244C32] transition-colors"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Step 2: Delivery Area */}
            <div className="bg-gray-50/70 p-4 sm:p-5 rounded-lg border border-gray-200 space-y-3">
              <h4 className="font-bold text-sm text-[#244C32] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#244C32] text-white text-xs flex items-center justify-center font-bold">২</span>
                <span>ডেলিভারি এরিয়া নির্বাচন করুন</span>
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <label className={`cursor-pointer p-3 rounded-md border flex flex-col justify-between transition-colors ${
                  cityArea === 'dhaka' 
                    ? 'border-[#244C32] bg-white ring-1 ring-[#244C32]' 
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}>
                  <input
                    type="radio"
                    name="cityArea"
                    checked={cityArea === 'dhaka'}
                    onChange={() => setCityArea('dhaka')}
                    className="hidden"
                  />
                  <div className="font-bold text-xs sm:text-sm text-[#244C32]">ঢাকা সিটির ভেতরে</div>
                  <div className="text-xs text-gray-500 mt-1">চার্জ: ৳{dhakaFee} (২৪-৪৮ ঘণ্টা)</div>
                </label>

                <label className={`cursor-pointer p-3 rounded-md border flex flex-col justify-between transition-colors ${
                  cityArea === 'outside' 
                    ? 'border-[#244C32] bg-white ring-1 ring-[#244C32]' 
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}>
                  <input
                    type="radio"
                    name="cityArea"
                    checked={cityArea === 'outside'}
                    onChange={() => setCityArea('outside')}
                    className="hidden"
                  />
                  <div className="font-bold text-xs sm:text-sm text-[#244C32]">ঢাকার বাইরে (সারা দেশ)</div>
                  <div className="text-xs text-gray-500 mt-1">চার্জ: ৳{outsideFee} (২-৩ দিন)</div>
                </label>
              </div>

              {cartTotal >= freeThreshold && (
                <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-md flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>৳{freeThreshold}+ শপিংয়ে আপনার ডেলিভারি চার্জ সম্পূর্ণ ফ্রি!</span>
                </div>
              )}
            </div>

            {/* Step 3: Payment Method */}
            <div className="bg-gray-50/70 p-4 sm:p-5 rounded-lg border border-gray-200 space-y-3">
              <h4 className="font-bold text-sm text-[#244C32] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#244C32] text-white text-xs flex items-center justify-center font-bold">৩</span>
                <span>পেমেন্ট পদ্ধতি</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className={`cursor-pointer p-3 rounded-md border text-center transition-colors ${
                  paymentMethod === 'cod' 
                    ? 'border-[#244C32] bg-white ring-1 ring-[#244C32] font-bold text-[#244C32]' 
                    : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="payMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="hidden"
                  />
                  <span className="text-xs block">ক্যাশ অন ডেলিভারি</span>
                  <span className="text-[10px] text-gray-500">পণ্য পেয়ে টাকা দিন</span>
                </label>

                <label className={`cursor-pointer p-3 rounded-md border text-center transition-colors ${
                  paymentMethod === 'bkash' 
                    ? 'border-[#E2136E] bg-[#E2136E]/5 ring-1 ring-[#E2136E] font-bold text-[#E2136E]' 
                    : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="payMethod"
                    checked={paymentMethod === 'bkash'}
                    onChange={() => setPaymentMethod('bkash')}
                    className="hidden"
                  />
                  <span className="text-xs block">বিকাশ (bKash)</span>
                  <span className="text-[10px] text-gray-500">ম্যানুয়াল/মার্চেন্ট পে</span>
                </label>

                <label className={`cursor-pointer p-3 rounded-md border text-center transition-colors ${
                  paymentMethod === 'nagad' 
                    ? 'border-[#F7941D] bg-[#F7941D]/5 ring-1 ring-[#F7941D] font-bold text-[#F7941D]' 
                    : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                }`}>
                  <input
                    type="radio"
                    name="payMethod"
                    checked={paymentMethod === 'nagad'}
                    onChange={() => setPaymentMethod('nagad')}
                    className="hidden"
                  />
                  <span className="text-xs block">নগদ (Nagad)</span>
                  <span className="text-[10px] text-gray-500">সহজ পেমেন্ট</span>
                </label>
              </div>
            </div>

          </div>

          {/* Right Summary: 5 cols */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5 space-y-4">
              <h4 className="font-bold text-sm text-[#244C32] border-b border-gray-200 pb-3">
                অর্ডার সারাংশ ({cart.length} টি আইটেম)
              </h4>

              {/* Items List */}
              <div className="max-h-60 overflow-y-auto space-y-3 pr-1 text-xs">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={item.product.image} alt={item.product.nameBn} className="w-10 h-10 rounded-md object-cover border border-gray-100 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 truncate">{item.product.nameBn}</p>
                        <p className="text-[11px] text-gray-500">{item.product.unit} × {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#244C32] shrink-0">
                      ৳{item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculation */}
              <div className="space-y-2 text-xs pt-2">
                <div className="flex justify-between text-gray-600">
                  <span>সাবটোটাল:</span>
                  <span className="font-bold text-gray-900">৳{cartTotal}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>কুপন ছাড় ({appliedCoupon?.code}):</span>
                    <span>-৳{discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-600">
                  <span>ডেলিভারি চার্জ:</span>
                  <span className="font-bold text-gray-900">
                    {deliveryFee === 0 ? 'ফ্রি' : `৳${deliveryFee}`}
                  </span>
                </div>

                <div className="flex justify-between text-lg font-black text-[#244C32] pt-3 border-t border-gray-200">
                  <span>সর্বমোট প্রদেয়:</span>
                  <span>৳{grandTotal}</span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="w-full h-12 bg-[#244C32] hover:bg-[#1B3B27] active:bg-[#142C1D] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-md font-bold text-sm tracking-wide shadow-xs transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer border border-[#1B3B27]"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>অর্ডার প্রসেসিং হচ্ছে...</span>
                  </div>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-emerald-300" />
                    <span>অর্ডার নিশ্চিত করুন (৳{grandTotal.toLocaleString('en-IN')})</span>
                    <ArrowRight className="w-4 h-4 text-white/80" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-gray-500 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ক্যাশ অন ডেলিভারি ও ১০০% নিরাপদ চেকআউট</span>
              </div>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
