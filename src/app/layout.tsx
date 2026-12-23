import type { Metadata, Viewport } from 'next';
import 'katex/dist/katex.min.css';
import './globals.css';
import { getCurrentUser } from '@/lib/auth';
import { AppProvider } from '@/components/AppProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#090B0E',
};

export const metadata: Metadata = {
  title: 'PHYSICS UNIVERSE — عالم الفيزياء والعلوم والرياضيات والميكانيكا | الأستاذ Likardo',
  description:
    'منصة PHYSICS UNIVERSE العلمية المجانية بإشراف الأستاذ Likardo: مسار تعلم من 4 مستويات، مختبر علمي تفاعلي بـ 9 محاكيات، بنك أسئلة عميقة، مكتبة مرجعية، وفيديوهات مقسمة بمحرك بحث ذكي.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var s=localStorage.getItem('pu_color_scheme');var m=document.querySelector('meta[name="color-scheme"]');if(m){m.content=s==='light'?'light':s==='system'?'light dark':'dark';}var fs=localStorage.getItem('pu_font_size');if(fs){document.documentElement.dataset.fontSize=fs;}if(localStorage.getItem('pu_reduced_motion')==='true'){document.documentElement.dataset.reducedMotion='true';}if(localStorage.getItem('pu_high_contrast')==='true'){document.documentElement.dataset.highContrast='true';}}catch(e){}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap"
        />
      </head>
      <body>
        <AppProvider
          initialUser={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                  avatarUrl: user.avatarUrl,
                  bio: user.bio,
                  locale: user.locale,
                }
              : null
          }
        >
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </AppProvider>
      </body>
    </html>
  );
}
