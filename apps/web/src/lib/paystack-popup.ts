'use client';

import { apiFetch } from '@/lib/api';

type PaystackConfig = {
  enabled: boolean;
  mode: 'test' | 'live' | null;
  publicKey: string | null;
};

type PaystackV2Instance = {
  resumeTransaction: (
    accessCode: string,
    callbacks?: {
      onSuccess?: (tx: { reference: string }) => void;
      onCancel?: () => void;
      onError?: (err: { message?: string }) => void;
    },
  ) => void;
};

declare global {
  interface Window {
    PaystackPop?: new () => PaystackV2Instance;
  }
}

let scriptPromise: Promise<boolean> | null = null;
let cachedConfig: { ts: number; data: PaystackConfig } | null = null;

/** Cached lookup of /payments/config (live/test mode + public key). */
export async function getPaystackConfig(): Promise<PaystackConfig> {
  if (cachedConfig && Date.now() - cachedConfig.ts < 5 * 60_000) {
    return cachedConfig.data;
  }
  try {
    const data = await apiFetch<PaystackConfig>('/payments/config');
    cachedConfig = { ts: Date.now(), data };
    return data;
  } catch {
    return {
      enabled: Boolean(process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY),
      mode: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.startsWith('pk_live_') ? 'live' : 'test',
      publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ?? null,
    };
  }
}

function loadPaystackV2(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (typeof window.PaystackPop === 'function') return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-paystack-v2="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(typeof window.PaystackPop === 'function'), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v2/inline.js';
    script.async = true;
    script.dataset.paystackV2 = '1';
    script.onload = () => resolve(typeof window.PaystackPop === 'function');
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Plug-and-play Paystack Modal launcher.
 * Uses Paystack Inline v2 (`resumeTransaction(accessCode)`) when available so users pay
 * right inside a sleek modal overlay without leaving the page, and automatically falls back
 * to `authorizationUrl` redirect if the script is blocked.
 */
export async function openPaystackCheckout(input: {
  accessCode?: string;
  authorizationUrl: string;
  onSuccess?: (reference: string) => void | Promise<void>;
  onCancel?: () => void;
  onError?: (message: string) => void;
}): Promise<'modal' | 'redirect'> {
  if (input.accessCode) {
    const loaded = await loadPaystackV2();
    if (loaded && typeof window.PaystackPop === 'function') {
      try {
        const popup = new window.PaystackPop();
        popup.resumeTransaction(input.accessCode, {
          onSuccess: (tx) => {
            void input.onSuccess?.(tx.reference);
          },
          onCancel: () => {
            input.onCancel?.();
          },
          onError: (err) => {
            input.onError?.(err?.message || 'Payment could not be completed.');
          },
        });
        return 'modal';
      } catch {
        // Fall back to standard hosted checkout redirect
      }
    }
  }

  window.location.assign(input.authorizationUrl);
  return 'redirect';
}
