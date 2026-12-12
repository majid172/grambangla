'use client';

import React from 'react';
import { Review } from '@/types';
import { Star, Quote, CheckCircle, Sparkles } from 'lucide-react';

const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    nameBn: 'মাহবুবুর রহমান',
    locationBn: 'উত্তরা, ঢাকা',
    rating: 5,
    date: '২ দিন আগে',
    commentBn: 'কাঠের ঘানিভাঙা সরিষার তেলটার ঝাঁঝ অসাধারণ! ভর্তা ও রান্নায় খাঁটি সরিষার তেলের যে আসল গ্রাম্য স্বাদ, তা বহু বছর পর পেলাম। প্যাকেজিংও খুব চমৎকার ও নিরাপদ ছিল।',
    verifiedBuyer: true,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    purchasedProduct: 'কাঠের ঘানিভাঙা সরিষার তেল – ১ লিটার'
  },
  {
    id: 'rev-2',
    nameBn: 'তানজিলা হক নোভা',
    locationBn: 'ধানমন্ডি, ঢাকা',
    rating: 5,
    date: '১ সপ্তাহ আগে',
    commentBn: 'পাবনার গাওয়া ঘি-এর দানাদার টেক্সচার এবং সুবাস সত্যি দারুণ। বাচ্চাদের পরাটা আর খিচুড়িতে দিয়ে খাওয়াচ্ছি, ওরা খুব পছন্দ করেছে। শতভাগ খাঁটি পণ্য।',
    verifiedBuyer: true,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    purchasedProduct: 'পাবনার খাঁটি দানাদার গাওয়া ঘি – ৫০০ গ্রাম'
  },
  {
    id: 'rev-3',
    nameBn: 'ইঞ্জিনিয়ার এনামুল কবির',
    locationBn: 'জিইসি মোড়, চট্টগ্রাম',
    rating: 5,
    date: '২ সপ্তাহ আগে',
    commentBn: 'যশোরের নলেন পাটালি গুড়ের কথা না বললেই নয়। কোনো ভেজাল বা চিনির কড়কড়ে ভাব নেই, মুখে দিলেই গলে যায়। পায়েস বানিয়েছিলাম, সবাই প্রশংসা করেছে।',
    verifiedBuyer: true,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    purchasedProduct: 'যশোরের খাঁটি খেজুরের নলেন পাটালি গুড় – ১ কেজি'
  },
  {
    id: 'rev-4',
    nameBn: 'ফারজানা ইয়াসমিন ইতি',
    locationBn: 'উপশহর, সিলেট',
    rating: 5,
    date: '৩ সপ্তাহ আগে',
    commentBn: 'কালোজিরা চালের সুবাস চমৎকার আর পাহাড়ি হলুদটা রান্নায় দিলে অপূর্ব সোনালী রঙ ধরে। Broccoli টিমকে অনেক ধন্যবাদ এমন সততার সাথে খাঁটি দেশি পণ্য পৌঁছে দেওয়ার জন্য।',
    verifiedBuyer: true,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    purchasedProduct: 'দিনাজপুরের সুগন্ধি কালোজিরা চাল – ২ কেজি'
  }
];

export default function Testimonials() {
  return (
    <section id="reviews" className="py-12 sm:py-16 lg:py-20 bg-[#FAF8F0] border-t border-[#244C32]/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 lg:mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#244C32] bg-[#244C32]/10 px-3 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#E5B83F]" />
            <span>গ্রাহক সন্তুষ্টি</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#244C32] tracking-tight">
            গ্রাহকদের মিষ্টি অভিজ্ঞতা
          </h2>
          <p className="mt-2 text-base text-gray-600">
            হাজারো পরিবার প্রতিদিন আমাদের বিশুদ্ধ খাদ্যের স্বাদে তৃপ্ত
          </p>
          <div className="mt-3 inline-block bg-[#E5B83F]/20 text-[#244C32] text-xs font-semibold px-3 py-1 rounded-full border border-[#E5B83F]/30">
            ℹ️ নমুনা গ্রাহক রিভিউ (ডেমো কন্টেন্ট হিসেবে সংরক্ষিত)
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {REVIEWS.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-[#244C32]/10 flex flex-col justify-between relative group transform hover:-translate-y-1"
            >
              {/* Top Quote Icon */}
              <div className="absolute top-4 right-4 text-[#E5B83F]/20 group-hover:text-[#E5B83F]/40 transition-colors">
                <Quote className="w-10 h-10 transform rotate-180" />
              </div>

              <div>
                {/* Star Rating */}
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#E5B83F] text-[#E5B83F]" />
                  ))}
                </div>

                {/* Comment */}
                <p className="text-sm text-gray-700 leading-relaxed italic relative z-10">
                  "{rev.commentBn}"
                </p>
              </div>

              {/* Reviewer Meta */}
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-3">
                <img
                  src={rev.avatar}
                  alt={rev.nameBn}
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#244C32]/20"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <h4 className="font-bold text-xs sm:text-sm text-[#244C32] truncate">
                      {rev.nameBn}
                    </h4>
                    {rev.verifiedBuyer && (
                      <span title="ভেরিফায়েড ক্রেতা">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    {rev.locationBn}
                  </div>
                  <div className="text-[10px] text-[#8B6E1A] font-medium truncate mt-0.5">
                    ক্রয়কৃত: {rev.purchasedProduct}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
