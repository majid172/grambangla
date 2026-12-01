'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSettings } from '@/context/SettingsContext';

export default function DynamicPageTitle() {
  const pathname = usePathname();
  const { settings } = useSettings();

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const siteName = settings.storeName?.trim() || 'Broccoli';

    if (pathname === '/') {
      document.title = `${siteName} | খাঁটি ও সতেজ অর্গানিক খাবার`;
    } else if (pathname === '/shop') {
      document.title = `শপ ও সমস্ত পণ্য | ${siteName}`;
    } else if (pathname === '/categories') {
      document.title = `ক্যাটাগরিসমূহ | ${siteName}`;
    } else if (pathname === '/contact') {
      document.title = `যোগাযোগ ও সাপোর্ট | ${siteName}`;
    } else if (pathname === '/admin/orders') {
      document.title = `অর্ডারসমূহ | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname === '/admin/products' || pathname === '/admin/product') {
      document.title = `পণ্য ক্যাটালগ | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname.startsWith('/admin/products/add')) {
      document.title = `নতুন পণ্য যোগ | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname.startsWith('/admin/products/edit')) {
      document.title = `পণ্য সম্পাদনা | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname === '/admin/categories' || pathname === '/admin/category') {
      document.title = `ক্যাটাগরি তালিকা | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname.startsWith('/admin/categories/add') || pathname.startsWith('/admin/category/add')) {
      document.title = `নতুন ক্যাটাগরি যোগ | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname.startsWith('/admin/categories/edit') || pathname.startsWith('/admin/category/edit')) {
      document.title = `ক্যাটাগরি সম্পাদনা | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname === '/admin/customers') {
      document.title = `গ্রাহক ও লিডস | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname === '/admin/coupons') {
      document.title = `কুপন ও ছাড় | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname === '/admin/settings') {
      document.title = `স্টোর সেটিংস | অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname.startsWith('/admin')) {
      document.title = `অ্যাডমিন পোর্টাল | ${siteName}`;
    } else if (pathname.startsWith('/details/') || pathname.startsWith('/products/')) {
      // Product detail pages will append product name, fallback to siteName
      if (!document.title.includes(siteName)) {
        document.title = `${siteName} | খাঁটি খাবার`;
      }
    } else {
      document.title = `${siteName} | খাঁটি ও সতেজ অর্গানিক খাবার`;
    }
  }, [pathname, settings.storeName]);

  return null;
}
