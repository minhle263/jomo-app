'use client';

import { useEffect } from 'react';
import { isDemoSessionActive } from '@/lib/clarity';

export function ClarityProvider() {
  useEffect(() => {
    const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
    if (!clarityId) return;
    if (isDemoSessionActive()) return;
    if (document.getElementById('ms-clarity-script')) return;

    const w = window as unknown as Record<string, unknown>;
    if (!w.clarity) {
      const q = (...args: unknown[]) => {
        ((q as unknown as { q: unknown[][] }).q = (q as unknown as { q: unknown[][] }).q || []).push(args);
      };
      w.clarity = q;
    }

    const script = document.createElement('script');
    script.id = 'ms-clarity-script';
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
    document.head.appendChild(script);
  }, []);

  return null;
}
