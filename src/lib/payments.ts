export type PaymentMethodType = 'bacs' | 'usdt' | 'card';

export const ALLOWED_PAYMENT_METHODS: readonly PaymentMethodType[] = ['bacs', 'usdt', 'card'] as const;

export const CRYPTO_PAYMENT_CONFIG = {
  asset: 'USDT',
  assetName: 'Tether USD',
  network: 'TRC20',
  blockchain: 'TRON',
  discountRate: 0.15,
  discountPercent: 15,
} as const;

export interface PublicPaymentConfig {
  usdtTrc20Wallet: string | null;
  usdtTrc20Configured: boolean;
  asset: 'USDT';
  network: 'TRC20';
  blockchain: 'TRON';
  cryptoDiscountRate: number;
  acceptedCryptoMethods: string[];
}

export function isValidPaymentMethod(value: unknown): value is PaymentMethodType {
  return typeof value === 'string' && (ALLOWED_PAYMENT_METHODS as readonly string[]).includes(value);
}

export function normalizePaymentMethod(value: unknown): PaymentMethodType | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'bacs') return 'bacs';
  if (normalized === 'usdt' || normalized === 'usdt_trc20' || normalized === 'usdt-trc20') return 'usdt';
  if (normalized === 'card' || normalized === 'credit_card' || normalized === 'credit-card') return 'card';
  return null;
}

export function getPaymentMethodLabel(method: PaymentMethodType): string {
  switch (method) {
    case 'usdt':
      return 'USDT (TRC20 — TRON Network Only)';
    case 'card':
      return 'Credit / Debit Card (Secure Payment Link)';
    case 'bacs':
    default:
      return 'Direct Bank Transfer';
  }
}

export function getPaymentMethodShortLabel(method: PaymentMethodType): string {
  switch (method) {
    case 'usdt':
      return 'USDT (TRC20)';
    case 'card':
      return 'Card (Payment Link)';
    case 'bacs':
    default:
      return 'Direct bank transfer';
  }
}

export function calculateOrderTotals(subtotal: number, shippingCost: number, paymentMethod: PaymentMethodType) {
  const safeSubtotal = Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0;
  const safeShipping = Number.isFinite(shippingCost) && shippingCost >= 0 ? shippingCost : 0;
  // 15% discount applies strictly to USDT (TRC20) crypto orders only
  const cryptoDiscount = paymentMethod === 'usdt' ? safeSubtotal * CRYPTO_PAYMENT_CONFIG.discountRate : 0;
  const discountedSubtotal = Math.max(0, safeSubtotal - cryptoDiscount);
  const grandTotal = discountedSubtotal + safeShipping;
  return {
    subtotal: safeSubtotal,
    cryptoDiscount,
    discountedSubtotal,
    shippingCost: safeShipping,
    grandTotal,
  };
}

const TRON_TX_HASH_REGEX = /^[a-fA-F0-9]{64}$/;

export function isValidTronTxHash(value: string): boolean {
  return TRON_TX_HASH_REGEX.test(value.trim());
}
