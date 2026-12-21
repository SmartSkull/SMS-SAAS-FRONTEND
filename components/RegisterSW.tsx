'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { PWAInstallBanner } from '@/components/ui/PWAInstallBanner';

// These auth pages show the install prompt as their own centered modal on load,
// so the global bottom banner is hidden there.
const ROOT_PATHS = ['/login', '/forgot-password', '/reset-password'];

export default function RegisterSW() {
  const pathname = usePathname();
  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
    }
  }, []);

  // Subscribe to web push (requests permission + saves subscription to backend)
  usePushNotifications();

  const onAuthPage = ROOT_PATHS.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  return onAuthPage ? null : <PWAInstallBanner />;
}
