import { OfflineIndicator } from '@/components/ui/OfflineIndicator';
import PageLoader from '@/components/ui/PageLoader';
import { ToastProvider } from '@/components/ui/Toast';
import RegisterSW from '@/components/RegisterSW';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
  title: {
    default: 'Smart Campus',
    template: '%s — Smart Campus',
  },
  description: 'All-in-one school management platform — fees, transport, academics, staff, library, hostel and more.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Smart Campus',
  },
  icons: {
    icon: [
      { url: '/images/logo.png', type: 'image/png' },
    ],
    apple: '/images/logo2.png',
    shortcut: '/images/logo.png',
  },
  openGraph: {
    title: 'Smart Campus',
    description: 'All-in-one school management platform — fees, transport, academics, staff, library, hostel and more.',
    images: [{ url: '/images/logo2.png', width: 512, height: 512, alt: 'Smart Campus' }],
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Smart Campus',
    description: 'All-in-one school management platform — fees, transport, academics, staff, library, hostel and more.',
    images: ['/images/logo2.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/png" href="/images/logo.png" />
        <link rel="apple-touch-icon" href="/images/logo2.png" />
        {/* PWA — applied before paint so the browser chrome matches the brand color */}
        <meta name="theme-color" content="#7c3aed" />
        <meta name="mobile-web-app-capable" content="yes" />
        {/*
          Capture beforeinstallprompt as early as possible — before React mounts.
          The event fires once and won't repeat, so we stash it on window.__pwaPrompt
          for the usePWAInstall hook to pick up whenever it initialises.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__pwaPrompt=e;});`,
          }}
        />
      </head>
      <body className={`${geist.variable} ${geistMono.variable} font-[family-name:var(--font-geist)] h-full antialiased`}>
        <Script id="brand-colors" strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=JSON.parse(localStorage.getItem('selected_school'));if(s){var p=s.primaryColor||'#2563eb',sec=s.secondaryColor||'#eff6ff',a=s.accentColor||'#84cc16';var r=document.documentElement.style;r.setProperty('--brand',p);r.setProperty('--brand-dark',p);r.setProperty('--brand-light',sec);r.setProperty('--brand-accent',a);r.setProperty('--brand-border',p+'33');r.setProperty('--brand-shadow',p+'40');r.setProperty('--school-primary',p);}}catch(e){}})();`,
          }}
        />
        <ToastProvider>
          <PageLoader />
          {children}
        </ToastProvider>
        <OfflineIndicator />
        <RegisterSW />
      </body>
    </html>
  );
}
