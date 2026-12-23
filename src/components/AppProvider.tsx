'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { dictionaries, Dictionary, Locale } from '@/lib/i18n';

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  avatarUrl?: string | null;
  bio?: string | null;
  locale?: string;
}

export type ColorSchemePref = 'dark' | 'light' | 'system';
export type FontSizePref = 'normal' | 'large' | 'xl';

export interface StudentPreferences {
  colorScheme: ColorSchemePref;
  fontSize: FontSizePref;
  reducedMotion: boolean;
  highContrast: boolean;
  notificationsEnabled: boolean;
  defaultPlaybackRate: number;
  defaultVideoQuality: '360p' | '480p' | '720p' | '1080p';
}

const DEFAULT_PREFS: StudentPreferences = {
  colorScheme: 'dark',
  fontSize: 'normal',
  reducedMotion: false,
  highContrast: false,
  notificationsEnabled: true,
  defaultPlaybackRate: 1,
  defaultVideoQuality: '1080p',
};

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  user: ClientUser | null;
  authLoading: boolean;
  locale: Locale;
  t: Dictionary;
  prefs: StudentPreferences;
  setLocale: (loc: Locale) => void;
  updatePrefs: (patch: Partial<StudentPreferences>) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyPreferencesToDOM(prefs: StudentPreferences) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute(
      'content',
      prefs.colorScheme === 'light' ? 'light' : prefs.colorScheme === 'system' ? 'light dark' : 'dark'
    );
  }
  document.documentElement.dataset.fontSize = prefs.fontSize;
  document.documentElement.dataset.reducedMotion = String(prefs.reducedMotion);
  document.documentElement.dataset.highContrast = String(prefs.highContrast);
}

export function AppProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: ClientUser | null;
}) {
  const [user, setUser] = useState<ClientUser | null>(initialUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [locale, setLocaleState] = useState<Locale>('ar');
  const [prefs, setPrefs] = useState<StudentPreferences>(DEFAULT_PREFS);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedLoc = window.localStorage.getItem('pa_locale') as Locale | null;
      if (savedLoc && ['ar', 'en', 'tr'].includes(savedLoc)) {
        setLocaleState(savedLoc);
      }
      const colorScheme = (window.localStorage.getItem('pu_color_scheme') as ColorSchemePref) || 'dark';
      const fontSize = (window.localStorage.getItem('pu_font_size') as FontSizePref) || 'normal';
      const reducedMotion = window.localStorage.getItem('pu_reduced_motion') === 'true';
      const highContrast = window.localStorage.getItem('pu_high_contrast') === 'true';
      const notificationsEnabled = window.localStorage.getItem('pu_notifications') !== 'false';
      const defaultPlaybackRate = Number(window.localStorage.getItem('pu_playback_rate') || '1') || 1;
      const defaultVideoQuality =
        (window.localStorage.getItem('pu_video_quality') as StudentPreferences['defaultVideoQuality']) || '1080p';

      const loaded: StudentPreferences = {
        colorScheme,
        fontSize,
        reducedMotion,
        highContrast,
        notificationsEnabled,
        defaultPlaybackRate,
        defaultVideoQuality,
      };
      setPrefs(loaded);
      applyPreferencesToDOM(loaded);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const dict = dictionaries[locale];
    document.documentElement.lang = locale;
    document.documentElement.dir = dict.dir;
  }, [locale]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    try {
      window.localStorage.setItem('pa_locale', loc);
    } catch {
      // ignore
    }
  }, []);

  const updatePrefs = useCallback((patch: Partial<StudentPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      applyPreferencesToDOM(next);
      try {
        window.localStorage.setItem('pu_color_scheme', next.colorScheme);
        window.localStorage.setItem('pu_font_size', next.fontSize);
        window.localStorage.setItem('pu_reduced_motion', String(next.reducedMotion));
        window.localStorage.setItem('pu_high_contrast', String(next.highContrast));
        window.localStorage.setItem('pu_notifications', String(next.notificationsEnabled));
        window.localStorage.setItem('pu_playback_rate', String(next.defaultPlaybackRate));
        window.localStorage.setItem('pu_video_quality', next.defaultVideoQuality);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const notify = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    notify(locale === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Signed out successfully', 'info');
    window.location.href = '/';
  }, [locale, notify]);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        locale,
        t: dictionaries[locale],
        prefs,
        setLocale,
        updatePrefs,
        refreshUser,
        logout,
        notify,
      }}
    >
      {children}
      {toast && (
        <div
          className="toast-banner"
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          style={{
            borderColor:
              toast.type === 'error'
                ? 'var(--crimson)'
                : toast.type === 'info'
                  ? 'var(--gold)'
                  : 'var(--emerald)',
          }}
        >
          <span
            style={{
              inlineSize: 10,
              blockSize: 10,
              borderRadius: '50%',
              background:
                toast.type === 'error'
                  ? 'var(--crimson)'
                  : toast.type === 'info'
                    ? 'var(--gold)'
                    : 'var(--emerald)',
              flexShrink: 0,
            }}
          />
          <span style={{ flex: 1, fontSize: '0.92rem' }}>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="إغلاق التنبيه"
            style={{
              background: 'transparent',
              border: 0,
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '1.1rem',
              minInlineSize: 32,
              minBlockSize: 32,
            }}
          >
            ×
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
