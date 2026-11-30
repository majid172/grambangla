'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { StoreSettings } from '@/types';
import { api } from '@/lib/api';

interface SettingsContextType {
  settings: StoreSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (newSettings: Partial<StoreSettings>) => Promise<boolean>;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'গ্রামবাংলা',
  hotline: '01312617206',
  whatsapp: '01312617206',
  email: 'info@grambangla.com',
  address: 'ঢাকা, বাংলাদেশ',
  deliveryDhaka: 70,
  deliveryOutside: 130,
  freeShippingThreshold: 2000,
  metaPixelId: '',
  isStoreOpen: true,
  announcementText: '',
};

const SettingsContext = createContext<SettingsContextType>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
  updateSettings: async () => false,
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      // 1. Check localStorage for instant hydration
      const cached = localStorage.getItem('gb_admin_settings');
      if (cached) {
        setSettings(JSON.parse(cached));
      }

      // 2. Fetch fresh from DB (Supabase / Backend)
      const res = await api.settings.get();
      if (res?.data) {
        setSettings(res.data);
        localStorage.setItem('gb_admin_settings', JSON.stringify(res.data));
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (settings.storeName && typeof document !== 'undefined') {
      document.title = `${settings.storeName} | খাঁটি খাবার, বাংলার স্বাদ`;
    }
  }, [settings.storeName]);

  const updateSettings = async (newSettings: Partial<StoreSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      localStorage.setItem('gb_admin_settings', JSON.stringify(updated));
      const res = await api.settings.update(updated);
      return Boolean(res?.success);
    } catch {
      return false;
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings: fetchSettings,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
