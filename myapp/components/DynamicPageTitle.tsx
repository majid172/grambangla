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
