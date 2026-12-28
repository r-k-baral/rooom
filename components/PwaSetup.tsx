'use client';

import { useEffect } from 'react';

// Loaded on every page, so that it does not miss the install event
import '@/hooks/useInstallApp';

const PwaSetup = () => {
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
