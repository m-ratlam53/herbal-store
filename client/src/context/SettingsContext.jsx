import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api.js';

export const SETTINGS_DEFAULTS = {
  storeName: 'HerbStore',
  storeEmail: 'hello@example.com',
  storePhone: '+91 00000 00000',
  whatsappNumber: '910000000000',
  freeShippingThreshold: 720,
  codEnabled: false,
  standardShippingCharge: 0,
  expressShippingCharge: 120,
  instagramHandle: 'your-handle',
  fssaiNumber: '00000000000000',
  gstNumber: '',
  branding: {
    logo: { url: null, public_id: null },
    primaryColor: '#2D5016',
  },
};

const SettingsContext = createContext({
  settings: SETTINGS_DEFAULTS,
  loading: true,
  refetch: () => {},
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(SETTINGS_DEFAULTS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/api/settings');
      const merged = {
        ...SETTINGS_DEFAULTS,
        ...data,
        branding: { ...SETTINGS_DEFAULTS.branding, ...(data?.branding ?? {}) },
      };
      setSettings(merged);
      if (merged.branding?.primaryColor) {
        document.documentElement.style.setProperty('--color-primary', merged.branding.primaryColor);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refetch: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
