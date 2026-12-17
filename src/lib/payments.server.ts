import crypto from 'crypto';
import { CRYPTO_PAYMENT_CONFIG, PublicPaymentConfig } from './payments';

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const TRON_ADDRESS_REGEX = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;

function decodeBase58(input: string): Buffer | null {
  const ZERO = BigInt(0);
  const BASE = BigInt(58);
  let num = ZERO;
  for (let i = 0; i < input.length; i += 1) {
    const idx = BASE58_ALPHABET.indexOf(input[i]);
    if (idx === -1) return null;
    num = num * BASE + BigInt(idx);
  }
  let hex = num.toString(16);
  if (hex.length % 2 !== 0) {
    hex = `0${hex}`;
  }
  const bytes = num === ZERO ? Buffer.alloc(0) : Buffer.from(hex, 'hex');
  let leadingZeros = 0;
  for (let i = 0; i < input.length && input[i] === '1'; i += 1) {
    leadingZeros += 1;
  }
  return Buffer.concat([Buffer.alloc(leadingZeros), bytes]);
}

/**
 * Validates a TRON (TRC20) mainnet address using format + Base58Check double-SHA256 checksum.
 */
export function isValidTronTrc20Address(address: string): boolean {
  const trimmed = address.trim();
  if (!TRON_ADDRESS_REGEX.test(trimmed)) return false;
  const decoded = decodeBase58(trimmed);
  if (!decoded || decoded.length !== 25) return false;
  // TRON mainnet Base58Check version byte is 0x41 ('T')
  if (decoded[0] !== 0x41) return false;
  const payload = decoded.subarray(0, 21);
  const checksum = decoded.subarray(21);
  const hash1 = crypto.createHash('sha256').update(payload).digest();
  const hash2 = crypto.createHash('sha256').update(hash1).digest();
  return checksum.equals(hash2.subarray(0, 4));
}

/**
 * Reads the configured USDT (TRC20) deposit wallet strictly from server environment variables.
 * Returns null if unset or if the address fails TRON Base58Check validation.
 */
export function getConfiguredUsdtTrc20Wallet(): string | null {
  const raw = (
    process.env.USDT_TRC20_WALLET_ADDRESS ||
    process.env.NEXT_PUBLIC_USDT_TRC20_WALLET_ADDRESS ||
    ''
  ).trim();

  if (!raw) return null;

  if (!isValidTronTrc20Address(raw)) {
    console.error('[Payment Config] Configured USDT_TRC20_WALLET_ADDRESS failed TRON TRC20 checksum validation and will not be served.');
    return null;
  }

  return raw;
}

export function getPublicPaymentConfig(): PublicPaymentConfig {
  const wallet = getConfiguredUsdtTrc20Wallet();
  return {
    usdtTrc20Wallet: wallet,
    usdtTrc20Configured: Boolean(wallet),
    asset: CRYPTO_PAYMENT_CONFIG.asset,
    network: CRYPTO_PAYMENT_CONFIG.network,
    blockchain: CRYPTO_PAYMENT_CONFIG.blockchain,
    cryptoDiscountRate: CRYPTO_PAYMENT_CONFIG.discountRate,
    acceptedCryptoMethods: ['USDT (TRC20)'],
    paypalEnabled: true,
    paypalDetailsIntegrated: false,
  };
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeEmailAddress(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 254) return false;
  if (/[\r\n]/.test(trimmed)) return false;
  return BASIC_EMAIL_REGEX.test(trimmed);
}

export function sanitizeHeaderText(value: unknown, maxLen = 120): string {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}
