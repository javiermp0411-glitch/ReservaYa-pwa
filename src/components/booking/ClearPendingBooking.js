'use client';

import { useEffect } from 'react';

const PENDING_BOOKING_KEY = 'reservaya-pending-booking-v1';

export default function ClearPendingBooking({ requestId }) {
  useEffect(() => {
    if (!requestId) return;

    try {
      const saved = localStorage.getItem(PENDING_BOOKING_KEY);
      if (saved && JSON.parse(saved).id === requestId) {
        localStorage.removeItem(PENDING_BOOKING_KEY);
      }
    } catch {
      // The successful reservation is already stored on the server.
    }
  }, [requestId]);

  return null;
}
