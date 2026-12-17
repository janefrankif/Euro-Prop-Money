'use client';

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { AlertTriangle, Check, Clock, Copy, Coins } from 'lucide-react';
import { isValidTronTxHash } from '../lib/payments';

interface UsdtTrc20WalletBoxProps {
  walletAddress: string | null;
  isLoading?: boolean;
  amountEur: number;
  orderId?: string;
  compact?: boolean;
  txHash?: string;
  onTxHashChange?: (value: string) => void;
}

export const UsdtTrc20WalletBox: React.FC<UsdtTrc20WalletBoxProps> = ({
  walletAddress,
  isLoading = false,
  amountEur,
  orderId,
  compact = false,
  txHash = '',
  onTxHashChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!walletAddress || !canvasRef.current) return;
    QRCode.toCanvas(
      canvasRef.current,
      walletAddress,
      {
        width: compact ? 132 : 164,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      },
      (err) => {
        if (err) {
          console.warn('Unable to render USDT TRC20 QR code:', err);
        }
      }
    );
  }, [walletAddress, compact]);

  const handleCopy = async () => {
    if (!walletAddress) return;
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = walletAddress;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const trimmedTx = txHash.trim();
  const txHashInvalid = trimmedTx.length > 0 && !isValidTronTxHash(trimmedTx);

  if (isLoading) {
    return (
      <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-mono">
        Loading USDT (TRC20) wallet details...
      </div>
    );
  }

  return (
    <div className={`bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 ${compact ? 'p-3.5' : 'p-4 sm:p-5'}`}>
      {/* Network Lock Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-emerald-950 font-bold text-xs font-mono">
          <Coins className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>USDT (TRC20) Wallet</span>
        </div>
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-700 text-white px-2 py-0.5 rounded">
          TRON · TRC20 Only
        </span>
      </div>

      {walletAddress ? (
        <>
          <div className={`flex ${compact ? 'flex-col sm:flex-row' : 'flex-col sm:flex-row'} items-start sm:items-center gap-3.5`}>
            {/* Local QR Code Canvas (no external network requests) */}
            <div className="bg-white p-2 rounded-lg border border-emerald-200 shrink-0 shadow-2xs">
              <canvas
                ref={canvasRef}
                aria-label="USDT TRC20 deposit wallet QR code"
                className="block"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2 w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-emerald-950 uppercase">
                  Deposit Address (TRC20)
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1 bg-white border border-emerald-300 rounded text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 flex items-center gap-1 cursor-pointer transition-colors shrink-0 font-mono"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Address'}</span>
                </button>
              </div>

              <div className="p-2.5 bg-white rounded-lg border border-emerald-300 break-all font-mono text-xs font-bold text-slate-900 select-all">
                {walletAddress}
              </div>

              <p className="text-[11px] text-emerald-900 leading-relaxed font-sans">
                Send the exact <strong>€{amountEur.toFixed(2)}</strong> equivalent in <strong>USDT</strong> on the <strong>TRON (TRC20)</strong> network. Your <strong>15%</strong> crypto discount is applied.
                {orderId ? (
                  <>
                    {' '}Keep Order <strong>{orderId}</strong> as your reference.
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {/* Optional TRON Transaction Hash Input (Checkout) or Read-Only Display (Receipt) */}
          {onTxHashChange ? (
            <div className="pt-2 border-t border-emerald-200/80 space-y-1">
              <label className="block text-[11px] font-semibold text-emerald-950 font-sans">
                TRON Transaction Hash / TxID <span className="text-emerald-700 font-normal">(optional, if already sent)</span>
              </label>
              <input
                type="text"
                value={txHash}
                onChange={(e) => onTxHashChange(e.target.value)}
                placeholder="64-character TRC20 TxID"
                maxLength={66}
                spellCheck={false}
                autoComplete="off"
                className={`w-full min-h-[40px] bg-white border rounded-lg px-3 py-1.5 text-xs font-mono text-slate-900 focus:outline-none transition-colors ${
                  txHashInvalid
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-emerald-300 focus:border-emerald-600'
                }`}
              />
              {txHashInvalid && (
                <p className="text-[11px] text-rose-700 font-sans">
                  Enter a valid 64-character hexadecimal TRON (TRC20) transaction hash, or leave blank to send after placing your order.
                </p>
              )}
            </div>
          ) : trimmedTx ? (
            <div className="pt-2 border-t border-emerald-200/80 text-[11px] font-mono text-emerald-950 break-all">
              <span className="font-bold">Submitted TxID: </span>
              <span>{trimmedTx}</span>
            </div>
          ) : null}
        </>
      ) : (
        <div className="p-3 bg-white border border-emerald-200 rounded-lg space-y-1.5 text-[11px] text-slate-700 leading-relaxed font-sans">
          <div className="flex items-center gap-1.5 font-bold text-slate-900 font-mono text-xs">
            <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>USDT (TRC20) wallet address sent upon order</span>
          </div>
          <p>
            Pay <strong>€{amountEur.toFixed(2)}</strong> equivalent in <strong>USDT</strong> on the <strong>TRON (TRC20)</strong> network with your <strong>15%</strong> crypto discount applied.
            {orderId
              ? ` Our Vault Dispatch team will email the official TRC20 deposit address for Order ${orderId} shortly.`
              : ' Our Vault Dispatch team will provide the official TRC20 deposit address directly after your order is submitted.'}
          </p>
        </div>
      )}

      {/* Strict TRC20-Only Warning */}
      <div className="flex items-start gap-2 text-[11px] text-amber-950 bg-amber-50/90 border border-amber-200 rounded-lg px-2.5 py-2 leading-snug font-sans">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>USDT (TRC20) only:</strong> This is the only cryptocurrency and network accepted. Do not send BTC, ETH, ERC20, BEP20, or other tokens/networks, or funds may be permanently lost.
        </span>
      </div>
    </div>
  );
};
