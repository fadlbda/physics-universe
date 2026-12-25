'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Globe,
  HelpCircle,
  Home,
  Library,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Orbit,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  User,
  Video,
  X,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { Locale } from '@/lib/i18n';
import { AtomIcon, GearIcon, IntegralIcon, PlanetIcon } from './PhysicsIcons';
import { DropdownButton } from './ui/Buttons';

export function SiteHeader() {
  const { user, t, locale, setLocale, logout, prefs, updatePrefs } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const isStaff = user && (user.role === 'ADMIN' || user.role === 'TEACHER');
  const isLight = prefs.colorScheme === 'light';
  const toggleTheme = () => updatePrefs({ colorScheme: isLight ? 'dark' : 'light' });

  const cycleLocale = () => {
    const order: Locale[] = ['ar', 'en', 'tr'];
    const next = order[(order.indexOf(locale) + 1) % order.length];
    setLocale(next);
  };

  const handleQuickSearch = () => {
    setMenuOpen(false);
    const el = document.getElementById('smart-scientific-search') as HTMLInputElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus();
      return;
    }
    router.push('/explore');
  };

  const isArabic = locale === 'ar';
  const labels = isArabic
    ? {
        home: 'الرئيسية',
        universe: 'استكشاف الكون',
        disciplines: 'التخصصات',
        physics: 'الفيزياء',
        mechanics: 'الميكانيكا',
        math: 'الرياضيات',
        astronomy: 'علم الفلك',
        lab: 'المختبر',
        qbank: 'بنك الأسئلة',
        library: 'المكتبة',
        scientists: 'العلماء',
        videos: 'الفيديوهات المقسّمة',
        quizzes: 'الاختبارات',
        whiteboard: 'سبورة Likardo',
        settings: 'الإعدادات',
        account: 'حسابي',
        admin: 'الإدارة',
        search: 'البحث العلمي',
      }
    : {
        home: 'Home',
        universe: 'Universe',
        disciplines: 'Sciences',
        physics: 'Physics',
        mechanics: 'Mechanics',
        math: 'Mathematics',
        astronomy: 'Astronomy',
        lab: 'Lab',
        qbank: 'Questions',
        library: 'Library',
        scientists: 'Scientists',
        videos: 'Video Parts',
        quizzes: 'Quizzes',
        whiteboard: 'Whiteboard',
        settings: 'Settings',
        account: 'Account',
        admin: 'Admin',
        search: 'Search',
      };

  const disciplineDropdownItems = [
    {
      id: 'physics',
      label: labels.physics,
      href: '/worlds/physics',
      icon: <AtomIcon size={18} />,
      badge: '11 فرعاً',
    },
    {
      id: 'mechanics',
      label: labels.mechanics,
      href: '/worlds/mechanics',
      icon: <GearIcon size={18} />,
      badge: '10 فروع',
    },
    {
      id: 'mathematics',
      label: labels.math,
      href: '/worlds/mathematics',
      icon: <IntegralIcon size={18} />,
      badge: '11 فرعاً',
    },
    {
      id: 'astronomy',
      label: labels.astronomy,
      href: '/worlds/astronomy',
      icon: <PlanetIcon size={18} />,
      badge: '10 فروع',
    },
    {
      id: 'videos',
      label: labels.videos,
      href: '/videos',
      icon: <Video size={18} aria-hidden="true" />,
    },
    {
      id: 'quizzes',
      label: labels.quizzes,
      href: '/quizzes',
      icon: <ClipboardCheck size={18} aria-hidden="true" />,
    },
    {
      id: 'whiteboard',
      label: labels.whiteboard,
      href: '/whiteboard',
      icon: <Compass size={18} aria-hidden="true" />,
    },
    {
      id: 'settings',
      label: labels.settings,
      href: '/settings',
      icon: <Settings size={18} aria-hidden="true" />,
    },
  ];

  const primaryDesktopNav = [
    { href: '/', label: labels.home, icon: Home, isActive: pathname === '/' },
    {
      href: '/observatory',
      label: labels.universe,
      icon: Orbit,
      isActive: pathname.startsWith('/observatory'),
    },
    {
      href: '/lab',
      label: labels.lab,
      icon: FlaskConical,
      isActive: pathname.startsWith('/lab'),
    },
    {
      href: '/question-bank',
      label: labels.qbank,
      icon: HelpCircle,
      isActive: pathname.startsWith('/question-bank'),
    },
    {
      href: '/library',
      label: labels.library,
      icon: Library,
      isActive: pathname.startsWith('/library'),
    },
    {
      href: '/scientists',
      label: labels.scientists,
      icon: Award,
      isActive: pathname.startsWith('/scientists'),
    },
  ];

  const disciplinesActive =
    pathname.startsWith('/worlds') ||
    pathname.startsWith('/videos') ||
    pathname.startsWith('/explore') ||
    pathname.startsWith('/quizzes');

  return (
    <>
      <header className="site-header">
        <a href="#main-content" className="skip-link">
          {isArabic ? 'انتقل إلى المحتوى الرئيسي' : 'Skip to main content'}
        </a>
        <div className="container header-row">
          <Link href="/" className="brand-lockup" onClick={() => setMenuOpen(false)}>
            <span className="brand-emblem" aria-hidden="true">
              <PlanetIcon size={20} />
            </span>
            <div className="brand-text-wrap">
              <div className="brand-title">PHYSICS UNIVERSE</div>
              <div className="mono brand-subtitle">الأستاذ Likardo</div>
            </div>
          </Link>

          <nav aria-label={isArabic ? 'التنقل الرئيسي' : 'Primary Navigation'} className="desktop-nav">
            <ul className="nav-links">
              <li>
                <Link
                  href="/"
                  className="nav-link"
                  aria-current={pathname === '/' ? 'page' : undefined}
                >
                  <Home size={18} aria-hidden="true" />
                  <span>{labels.home}</span>
                </Link>
              </li>
              <li>
                <DropdownButton
                  label={labels.disciplines}
                  icon={<Compass size={18} aria-hidden="true" />}
                  items={disciplineDropdownItems}
                  active={disciplinesActive}
                />
              </li>
              {primaryDesktopNav.slice(1).map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="nav-link"
                      aria-current={item.isActive ? 'page' : undefined}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <button
                type="button"
                className="btn btn-icon btn-ghost"
                onClick={handleQuickSearch}
                aria-label={labels.search}
                title={labels.search}
              >
                <Search size={18} aria-hidden="true" />
              </button>

              <Link
                href="/settings"
                className={`btn btn-icon ${pathname.startsWith('/settings') ? 'btn-primary' : 'btn-ghost'}`}
                aria-label={labels.settings}
                title={labels.settings}
              >
                <Settings size={18} aria-hidden="true" />
              </Link>

              <button
                type="button"
                className="btn btn-icon btn-ghost"
                onClick={toggleTheme}
                aria-label={isLight ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع النهاري'}
                title={isLight ? 'الوضع الليلي' : 'الوضع النهاري'}
              >
                {isLight ? (
                  <Moon size={18} style={{ color: 'var(--cyan-2050)' }} aria-hidden="true" />
                ) : (
                  <Sun size={18} style={{ color: 'var(--gold)' }} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minBlockSize: 42, paddingInline: 10 }}
                onClick={cycleLocale}
                aria-label="تغيير اللغة"
                title="تغيير اللغة (AR / EN / TR)"
              >
                <Globe size={16} aria-hidden="true" />
                <span className="mono" style={{ fontSize: '0.75rem' }}>{locale.toUpperCase()}</span>
              </button>

              {user ? (
                <>
                  <Link
                    href="/student"
                    className={`btn btn-sm ${pathname.startsWith('/student') ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ minBlockSize: 42, paddingInline: 12 }}
                  >
                    <User size={16} aria-hidden="true" />
                    <span>{labels.account}</span>
                  </Link>
                  {isStaff && (
                    <Link
                      href="/admin"
                      className={`btn btn-sm ${pathname.startsWith('/admin') ? 'btn-primary' : 'btn-outline'}`}
                      style={{ minBlockSize: 42, paddingInline: 12 }}
                    >
                      <ShieldCheck size={16} aria-hidden="true" />
                      <span>{labels.admin}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    className="btn btn-icon btn-ghost"
                    onClick={logout}
                    aria-label={t.nav.logout}
                    title={t.nav.logout}
                  >
                    <LogOut size={16} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="btn btn-primary btn-sm"
                  style={{ minBlockSize: 42, paddingInline: 14 }}
                >
                  <LogIn size={16} aria-hidden="true" />
                  <span>{labels.account}</span>
                </Link>
              )}
            </div>
          </nav>

          {/* Compact Mobile Header Actions — Fits cleanly even at 360px */}
          <div className="mobile-menu-btn" style={{ gap: 4, alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-icon btn-ghost mobile-hide-xs"
              onClick={handleQuickSearch}
              aria-label={labels.search}
            >
              <Search size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-icon btn-ghost mobile-hdr-btn"
              onClick={toggleTheme}
              aria-label={isLight ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع النهاري'}
            >
              {isLight ? (
                <Moon size={17} style={{ color: 'var(--cyan-2050)' }} aria-hidden="true" />
              ) : (
                <Sun size={17} style={{ color: 'var(--gold)' }} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="btn btn-icon btn-ghost mobile-hdr-btn"
              onClick={cycleLocale}
              aria-label="تغيير اللغة"
            >
              <span className="mono" style={{ fontSize: '0.72rem' }}>{locale.toUpperCase()}</span>
            </button>
            <button
              type="button"
              className="btn btn-icon btn-ghost mobile-hdr-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={t.nav.menu}
            >
              {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Full Organized Mobile Drawer covering all sections + 1-tap Search & Settings */}
        {menuOpen && (
          <nav className="mobile-drawer" aria-label={isArabic ? 'القائمة الجوالة' : 'Mobile Navigation'}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleQuickSearch}
            >
              <Search size={18} aria-hidden="true" />
              <span>{labels.search} — ابحث في الدروس والمعادلات والكتب</span>
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Link href="/" className="nav-link" aria-current={pathname === '/' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Home size={18} aria-hidden="true" /> <span>{labels.home}</span>
              </Link>
              <Link href="/settings" className="nav-link" aria-current={pathname.startsWith('/settings') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Settings size={18} aria-hidden="true" /> <span>{labels.settings}</span>
              </Link>
              <Link href="/observatory" className="nav-link" aria-current={pathname.startsWith('/observatory') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Orbit size={18} aria-hidden="true" /> <span>{labels.universe}</span>
              </Link>
              <Link href="/worlds/physics" className="nav-link" aria-current={pathname === '/worlds/physics' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <AtomIcon size={18} /> <span>{labels.physics}</span>
              </Link>
              <Link href="/worlds/mechanics" className="nav-link" aria-current={pathname === '/worlds/mechanics' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <GearIcon size={18} /> <span>{labels.mechanics}</span>
              </Link>
              <Link href="/worlds/mathematics" className="nav-link" aria-current={pathname === '/worlds/mathematics' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <IntegralIcon size={18} /> <span>{labels.math}</span>
              </Link>
              <Link href="/worlds/astronomy" className="nav-link" aria-current={pathname === '/worlds/astronomy' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <PlanetIcon size={18} /> <span>{labels.astronomy}</span>
              </Link>
              <Link href="/lab" className="nav-link" aria-current={pathname.startsWith('/lab') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <FlaskConical size={18} aria-hidden="true" /> <span>{labels.lab}</span>
              </Link>
              <Link href="/question-bank" className="nav-link" aria-current={pathname.startsWith('/question-bank') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <HelpCircle size={18} aria-hidden="true" /> <span>{labels.qbank}</span>
              </Link>
              <Link href="/library" className="nav-link" aria-current={pathname.startsWith('/library') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Library size={18} aria-hidden="true" /> <span>{labels.library}</span>
              </Link>
              <Link href="/scientists" className="nav-link" aria-current={pathname.startsWith('/scientists') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Award size={18} aria-hidden="true" /> <span>{labels.scientists}</span>
              </Link>
              <Link href="/videos" className="nav-link" aria-current={pathname.startsWith('/videos') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Video size={18} aria-hidden="true" /> <span>{labels.videos}</span>
              </Link>
              <Link href="/quizzes" className="nav-link" aria-current={pathname.startsWith('/quizzes') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <ClipboardCheck size={18} aria-hidden="true" /> <span>{labels.quizzes}</span>
              </Link>
              <Link href="/whiteboard" className="nav-link" aria-current={pathname.startsWith('/whiteboard') ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Compass size={18} aria-hidden="true" /> <span>{labels.whiteboard}</span>
              </Link>
            </div>

            <hr style={{ border: 0, borderBlockStart: '1px solid var(--border-subtle)', marginBlock: 6 }} />
            {user ? (
              <div style={{ display: 'grid', gap: 8 }}>
                <Link href="/student" className="btn btn-secondary" onClick={() => setMenuOpen(false)}>
                  <User size={18} aria-hidden="true" />
                  <span>{labels.account}</span>
                </Link>
                {isStaff && (
                  <Link href="/admin" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>{labels.admin}</span>
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                >
                  <LogOut size={18} aria-hidden="true" />
                  <span>{t.nav.logout}</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Link href="/login" className="btn btn-secondary" onClick={() => setMenuOpen(false)}>
                  {t.nav.login}
                </Link>
                <Link href="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                  {t.nav.register}
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="التنقل السريع للهاتف">
        <Link href="/" className="mobile-bottom-item" aria-current={pathname === '/' ? 'page' : undefined}>
          <Home size={20} aria-hidden="true" />
          <span>{labels.home}</span>
        </Link>
        <Link href="/worlds" className="mobile-bottom-item" aria-current={pathname.startsWith('/worlds') ? 'page' : undefined}>
          <Compass size={20} aria-hidden="true" />
          <span>{labels.disciplines}</span>
        </Link>
        <Link href="/lab" className="mobile-bottom-item" aria-current={pathname.startsWith('/lab') ? 'page' : undefined}>
          <FlaskConical size={20} aria-hidden="true" />
          <span>{labels.lab}</span>
        </Link>
        <Link href="/library" className="mobile-bottom-item" aria-current={pathname.startsWith('/library') ? 'page' : undefined}>
          <Library size={20} aria-hidden="true" />
          <span>{labels.library}</span>
        </Link>
        <Link href={user ? '/student' : '/login'} className="mobile-bottom-item" aria-current={pathname.startsWith('/student') || pathname === '/login' ? 'page' : undefined}>
          <User size={20} aria-hidden="true" />
          <span>{labels.account}</span>
        </Link>
      </nav>
    </>
  );
}
