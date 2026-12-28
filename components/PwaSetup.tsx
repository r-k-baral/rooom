'use client';

import { useEffect } from 'react';

// Loaded on every page, so that it does not miss the install event
import '@/hooks/useInstallApp';
import { useTheme } from '@/hooks/useTheme';

const PwaSetup = () => {
  const { theme } = useTheme();

  // The bar of the phone or app window gets the colour of the menu
  useEffect(() => {
    const bar = getComputedStyle(document.documentElement).getPropertyValue('--bar');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', `rgb(${bar.trim().replaceAll(' ', ', ')})`);
  }, [theme]);

  useEffect(() => {
    // In development it would only get in the way
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) {
      return;
    }
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch((error) => console.error('Could not start the offline page', error));
  }, []);

  return null;
};

export default PwaSetup;
