'use client';

import { useEffect, useState } from 'react';
import type { PublicPaymentConfig } from '../lib/payments';

const DEFAULT_CONFIG: PublicPaymentConfig = {
  usdtTrc20Wallet: null,
  usdtTrc20Configured: false,
  asset: 'USDT',
  network: 'TRC20',
  blockchain: 'TRON',
  cryptoDiscountRate: 0.15,
  acceptedCryptoMethods: ['USDT (TRC20)'],
  paypalEnabled: true,
  paypalDetailsIntegrated: false,
};

export function usePaymentConfig(enabled = true) {
  const [config, setConfig] = useState<PublicPaymentConfig>(DEFAULT_CONFIG);
  const [isLoading, setIsLoading] = useState<boolean>(enabled);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    fetch('/api/payment-config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicPaymentConfig | null) => {
        if (!cancelled && data && typeof data === 'object') {
          setConfig({
            ...DEFAULT_CONFIG,
            ...data,
            usdtTrc20Wallet: typeof data.usdtTrc20Wallet === 'string' && data.usdtTrc20Wallet.trim()
              ? data.usdtTrc20Wallet.trim()
              : null,
            usdtTrc20Configured: Boolean(data.usdtTrc20Wallet && data.usdtTrc20Configured),
          });
        }
      })
      .catch(() => {
        // Keep safe default (no wallet displayed) if request fails
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { config, isLoading };
}
