'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations
          .filter((registration) => registration.active?.scriptURL.endsWith('/service-worker.js'))
          .forEach((registration) => registration.unregister());
      });
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('reservaya-'))
            .map((key) => caches.delete(key)),
        ),
      );
      return;
    }

    navigator.serviceWorker.register('/service-worker.js').catch((error) => {
      console.error('No se pudo registrar el service worker:', error);
    });
  }, []);

  return null;
}
