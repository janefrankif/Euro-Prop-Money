import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import {
  getPaymentMethodLabel,
  isValidTronTxHash,
  normalizePaymentMethod,
} from '../../../lib/payments';
import {
  escapeHtml,
  getConfiguredUsdtTrc20Wallet,
  isSafeEmailAddress,
  sanitizeHeaderText,
} from '../../../lib/payments.server';

export interface OrderItem {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  finish?: string;
  printType?: string;
  total?: number;
}

export interface SendEmailPayload {
  recipientEmail?: string;
  customerEmail?: string;
  recipientName?: string;
  customerName?: string;
  orderId: string;
  orderDate?: string;
  phone?: string;
  companyName?: string;
  streetAddress?: string;
  apartment?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  paymentMethod?: string;
  txHash?: string;
  shippingMethod?: string;
  shippingCost?: number;
  subtotal?: number;
  discountAmount?: number;
  total?: number;
  totalPayable?: number;
  orderItems?: OrderItem[];
  items?: OrderItem[];
  orderNotes?: string;
}

function toSafeMoney(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SendEmailPayload;
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Validation Error', message: 'Invalid request payload.' },
        { status: 400 }
      );
    }

    const rawRecipientEmail = body.recipientEmail || body.customerEmail;
    const recipientName = sanitizeHeaderText(body.recipientName || body.customerName || 'Valued Client', 120);
    const orderId = sanitizeHeaderText(body.orderId, 40);
    const rawItems = Array.isArray(body.orderItems)
      ? body.orderItems
      : Array.isArray(body.items)
        ? body.items
        : [];

    if (!orderId || !isSafeEmailAddress(rawRecipientEmail)) {
      return NextResponse.json(
        {
          error: 'Validation Error',
          message: 'Please provide a valid order ID and email address.',
        },
        { status: 400 }
      );
    }
    const recipientEmail = rawRecipientEmail.trim();

    const paymentMethod = normalizePaymentMethod(body.paymentMethod ?? 'bacs');
    if (!paymentMethod) {
      return NextResponse.json(
        {
          error: 'Validation Error',
          message: 'Unsupported payment method. Accepted methods: Direct Bank Transfer, USDT (TRC20), or Credit / Debit Card.',
        },
        { status: 400 }
      );
    }

    const rawTxHash = typeof body.txHash === 'string' ? body.txHash.trim() : '';
    if (paymentMethod === 'usdt' && rawTxHash.length > 0 && !isValidTronTxHash(rawTxHash)) {
      return NextResponse.json(
        {
          error: 'Validation Error',
          message: 'Invalid TRON (TRC20) transaction hash. Expected a 64-character hexadecimal TxID.',
        },
        { status: 400 }
      );
    }
    const verifiedTxHash = paymentMethod === 'usdt' && rawTxHash ? rawTxHash : '';

    const items = rawItems.slice(0, 100).map((item) => {
      const price = toSafeMoney(item?.price);
      const quantity = typeof item?.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
        ? Math.min(Math.floor(item.quantity), 10000)
        : 1;
      const lineTotal = typeof item?.total === 'number' && Number.isFinite(item.total) && item.total >= 0
        ? item.total
        : price * quantity;
      return {
        name: sanitizeHeaderText(item?.name || 'Item', 200),
        finish: item?.finish ? sanitizeHeaderText(item.finish, 60) : '',
        printType: item?.printType ? sanitizeHeaderText(item.printType, 60) : '',
        price,
        quantity,
        lineTotal,
      };
    });

    const shippingCost = toSafeMoney(body.shippingCost);
    const subtotalFromItems = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const rawSubtotal = toSafeMoney(body.subtotal);
    const effectiveSubtotal = rawSubtotal > 0 ? rawSubtotal : subtotalFromItems;
    // Enforce 15% discount strictly on USDT (TRC20) crypto orders
    const discountAmount = paymentMethod === 'usdt' ? effectiveSubtotal * 0.15 : 0;
    const computedTotal = Math.max(0, effectiveSubtotal - discountAmount + shippingCost);
    const fallbackTotal = toSafeMoney(body.total ?? body.totalPayable);
    const totalPayable = effectiveSubtotal > 0 ? computedTotal : fallbackTotal;

    const usdtTrc20Wallet = paymentMethod === 'usdt' ? getConfiguredUsdtTrc20Wallet() : null;
    const paymentMethodLabel = getPaymentMethodLabel(paymentMethod);

    // SMTP Configuration with priority for SMTP_* and fallback to EMAIL_SERVER_*
    const host = process.env.SMTP_HOST || process.env.EMAIL_SERVER_HOST || 'smtp.zoho.com';
    const port = parseInt(process.env.SMTP_PORT || process.env.EMAIL_SERVER_PORT || '465', 10);
    const isSecure = process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;
    const user = process.env.SMTP_USER || process.env.EMAIL_SERVER_USER || 'dispatch@europropmoney.de';
    const pass = process.env.SMTP_PASSWORD || process.env.EMAIL_SERVER_PASSWORD || process.env.EMAIL_SERVER || '';

    const rawEmailFrom = process.env.EMAIL_FROM || user;
    const sender = rawEmailFrom.includes('<')
      ? rawEmailFrom
      : `"Euro Prop Money" <${rawEmailFrom}>`;

    const dispatchInbox = 'dispatch@europropmoney.de';

    if (!pass) {
      return NextResponse.json(
        {
          success: true,
          simulated: true,
          orderId,
          paymentMethod,
          message: 'Order confirmation registered.',
        },
        { status: 200 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: isSecure,
      auth: {
        user,
        pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 5000,
    });

    const itemsRows = items
      .map(
        (item) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #1e293b;">
            <strong style="color: #0f172a;">${escapeHtml(item.name)}</strong>
            ${item.finish ? `<br><span style="font-size: 11px; color: #64748b;">Finish: ${escapeHtml(item.finish)}</span>` : ''}
            ${item.printType ? `<span style="font-size: 11px; color: #64748b;"> · ${escapeHtml(item.printType)}</span>` : ''}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #1e293b; text-align: center;">
            ${item.quantity}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #1e293b; text-align: right;">
            €${item.price.toFixed(2)}
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: bold; color: #0f172a; text-align: right;">
            €${item.lineTotal.toFixed(2)}
          </td>
        </tr>
      `
      )
      .join('');

    const formattedAddress =
      [
        body.streetAddress,
        body.apartment,
        body.city,
        body.state,
        body.postcode,
        body.country || 'Germany',
      ]
        .filter((part) => typeof part === 'string' && part.trim().length > 0)
        .map((part) => escapeHtml(part!.trim()))
        .join(', ') || 'Berlin Central Soundstage / Pickup';

    const safeOrderId = escapeHtml(orderId);
    const safeRecipientName = escapeHtml(recipientName);
    const safeRecipientEmail = escapeHtml(recipientEmail);
    const safePhone = body.phone ? escapeHtml(String(body.phone).trim().slice(0, 40)) : '';
    const safeNotes = body.orderNotes ? escapeHtml(String(body.orderNotes).trim().slice(0, 1000)) : '';
    const safePaymentLabel = escapeHtml(paymentMethodLabel);

    let customerPaymentInstructionsHtml = '';
    if (paymentMethod === 'usdt') {
      if (usdtTrc20Wallet) {
        customerPaymentInstructionsHtml = `
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #334155; line-height: 1.5;">
            Please send the exact <strong>€${totalPayable.toFixed(2)}</strong> equivalent in <strong>USDT</strong> on the <strong>TRON (TRC20)</strong> network only to the address below (15% crypto discount applied):
          </p>
          <div style="background-color: #ffffff; border: 1px solid #6ee7b7; border-radius: 6px; padding: 10px 12px; font-family: monospace; font-size: 12px; font-weight: bold; color: #0f172a; word-break: break-all; margin: 8px 0;">
            ${escapeHtml(usdtTrc20Wallet)}
          </div>
          ${verifiedTxHash ? `<p style="margin: 6px 0 0 0; font-size: 11px; font-family: monospace; color: #065f46; word-break: break-all;"><strong>Submitted TxID:</strong> ${escapeHtml(verifiedTxHash)}</p>` : ''}
          <p style="margin: 8px 0 0 0; font-size: 11px; color: #92400e; line-height: 1.4;">
            <strong>Important:</strong> USDT (TRC20) is the only accepted cryptocurrency and network. Do not send BTC, ETH, ERC20, BEP20, or other assets/networks.
          </p>
        `;
      } else {
        customerPaymentInstructionsHtml = `
          <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.5;">
            Your 15% crypto discount has been applied. Our Vault Dispatch team will provide the official <strong>USDT (TRC20 / TRON)</strong> deposit wallet address for Order ID <strong>#${safeOrderId}</strong> upon reviewing your order. USDT (TRC20) is the only accepted cryptocurrency.
          </p>
        `;
      }
    } else if (paymentMethod === 'card') {
      customerPaymentInstructionsHtml = `
        <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.5;">
          You selected <strong>Credit / Debit Card</strong> for Order ID <strong>#${safeOrderId}</strong>. A secure hosted payment link will be emailed directly to you by our Vault Dispatch team after reviewing your order. Please never share card details by email.
        </p>
      `;
    } else {
      customerPaymentInstructionsHtml = `
        <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.5;">
          Specific bank transfer settlement details (IBAN/SWIFT) for Order ID <strong>#${safeOrderId}</strong> will be provided directly by our Vault Dispatch team upon reviewing your new order.
        </p>
      `;
    }

    const customerHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation #${safeOrderId}</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #0f172a;">
          <div style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <div style="background-color: #0f172a; padding: 28px; text-align: center; color: #ffffff; border-bottom: 3px solid #f59e0b;">
              <span style="font-family: monospace; font-size: 11px; color: #f59e0b; text-transform: uppercase; letter-spacing: 2px; font-weight: bold;">
                OFFICIAL ORDER REQUISITION
              </span>
              <h1 style="margin: 8px 0 0 0; font-size: 24px; font-weight: 800; color: #ffffff;">
                CINE EURO PROPS EU
              </h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #94a3b8; font-family: monospace;">
                European Central Bank ECB/2013/10 Certified Studio Supplier
              </p>
            </div>

            <div style="padding: 28px;">
              <h2 style="font-size: 18px; color: #0f172a; margin-top: 0;">
                Order Confirmation #${safeOrderId}
              </h2>
              <p style="font-size: 13px; color: #475569; line-height: 1.6;">
                Dear <strong>${safeRecipientName}</strong>,<br>
                Thank you for your order with Euro Prop Money. Your studio requisition <strong>#${safeOrderId}</strong> has been received by our Berlin Central Vault Dispatch Desk.
              </p>

              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid ${paymentMethod === 'usdt' ? '#059669' : paymentMethod === 'card' ? '#2563eb' : '#f59e0b'}; padding: 16px; border-radius: 6px; margin: 20px 0;">
                <h4 style="margin: 0 0 6px 0; font-size: 13px; font-family: monospace; text-transform: uppercase; color: ${paymentMethod === 'usdt' ? '#047857' : paymentMethod === 'card' ? '#1d4ed8' : '#b45309'};">
                  Settlement Method: ${safePaymentLabel}
                </h4>
                ${customerPaymentInstructionsHtml}
              </div>

              <h3 style="font-size: 13px; font-family: monospace; text-transform: uppercase; color: #64748b; margin: 24px 0 10px 0; letter-spacing: 0.5px;">
                Requisition Summary
              </h3>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <thead>
                  <tr style="background-color: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: left; font-size: 11px; font-family: monospace; color: #475569;">
                    <th style="padding: 10px 12px;">Prop Stack Description</th>
                    <th style="padding: 10px 12px; text-align: center;">Qty</th>
                    <th style="padding: 10px 12px; text-align: right;">Unit Price</th>
                    <th style="padding: 10px 12px; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsRows}
                </tbody>
                <tfoot>
                  ${discountAmount > 0 ? `
                    <tr>
                      <td colspan="3" style="padding: 10px 12px; text-align: right; font-size: 13px; color: #047857;">Crypto Discount (USDT TRC20 · 15%):</td>
                      <td style="padding: 10px 12px; text-align: right; font-size: 13px; font-weight: bold; color: #047857;">-€${discountAmount.toFixed(2)}</td>
                    </tr>
                  ` : ''}
                  ${shippingCost > 0 ? `
                    <tr>
                      <td colspan="3" style="padding: 10px 12px; text-align: right; font-size: 13px; color: #64748b;">Shipping Courier:</td>
                      <td style="padding: 10px 12px; text-align: right; font-size: 13px; font-weight: bold; color: #0f172a;">€${shippingCost.toFixed(2)}</td>
                    </tr>
                  ` : ''}
                  <tr>
                    <td colspan="3" style="padding: 12px; text-align: right; font-size: 15px; font-weight: bold; color: #0f172a; border-top: 2px solid #e2e8f0;">Grand Total Payable:</td>
                    <td style="padding: 12px; text-align: right; font-size: 16px; font-weight: 800; color: #b45309; border-top: 2px solid #e2e8f0;">€${totalPayable.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>

              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; border-radius: 8px; margin-top: 16px; font-size: 12px; color: #475569;">
                <strong style="color: #0f172a;">Soundstage / Delivery Address:</strong><br>
                ${formattedAddress}
                ${safePhone ? `<br><strong style="color: #0f172a;">Phone / Contact:</strong> ${safePhone}` : ''}
              </div>
            </div>

            <div style="background-color: #0f172a; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #1e293b;">
              <p style="margin: 0 0 6px 0; color: #ffffff; font-weight: bold;">
                Euro Prop Money EU · 24/7 Studio Dispatch Hotline
              </p>
              <p style="margin: 0 0 8px 0;">
                Stralauer Allee 7, 10245 Berlin · Direct Call / WhatsApp: +44 7456 042074 · Email: dispatch@europropmoney.de
              </p>
              <p style="margin: 0; font-size: 10px; color: #64748b;">
                Compliant with European Central Bank Decision ECB/2013/10 Section 2.
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    const dispatchHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>NEW ORDER #${safeOrderId}</title>
        </head>
        <body style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 20px; color: #0f172a;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 2px solid #0f172a; border-radius: 8px; padding: 24px;">
            <div style="border-bottom: 2px solid #f59e0b; padding-bottom: 12px; margin-bottom: 16px;">
              <span style="font-size: 11px; font-weight: bold; color: #f59e0b; font-family: monospace;">VAULT ALERT · NEW ORDER</span>
              <h2 style="margin: 4px 0 0 0; font-size: 20px;">Order #${safeOrderId} — €${totalPayable.toFixed(2)}</h2>
            </div>
            <p><strong>Customer:</strong> ${safeRecipientName} (${safeRecipientEmail})</p>
            <p><strong>Phone:</strong> ${safePhone || 'Not provided'}</p>
            <p><strong>Payment:</strong> ${safePaymentLabel}</p>
            ${verifiedTxHash ? `<p style="word-break: break-all;"><strong>Submitted TRC20 TxID:</strong> <code>${escapeHtml(verifiedTxHash)}</code></p>` : ''}
            <p><strong>Delivery Address:</strong> ${formattedAddress}</p>
            ${safeNotes ? `<p><strong>Notes:</strong> ${safeNotes}</p>` : ''}
            <table style="width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px;">
              <thead>
                <tr style="background-color: #f1f5f9; text-align: left;">
                  <th style="padding: 6px;">Item</th>
                  <th style="padding: 6px; text-align: center;">Qty</th>
                  <th style="padding: 6px; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${items
                  .map(
                    (i) => `
                  <tr>
                    <td style="padding: 6px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(i.name)} ${i.finish ? `(${escapeHtml(i.finish)})` : ''}</td>
                    <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; text-align: center;">${i.quantity}</td>
                    <td style="padding: 6px; border-bottom: 1px solid #e2e8f0; text-align: right;">€${i.lineTotal.toFixed(2)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </body>
      </html>
    `;

    const customerMail = {
      from: sender,
      to: recipientEmail,
      subject: `Order Confirmation #${orderId} - Euro Prop Money EU`,
      html: customerHtml,
    };

    const dispatchMail = {
      from: sender,
      to: dispatchInbox,
      subject: `[NEW ORDER REQUISITION] #${orderId} - €${totalPayable.toFixed(2)} (${recipientName})`,
      html: dispatchHtml,
    };

    const [customerRes, dispatchRes] = await Promise.all([
      transporter.sendMail(customerMail),
      transporter.sendMail(dispatchMail),
    ]);

    return NextResponse.json(
      {
        success: true,
        orderId,
        paymentMethod,
        customerMessageId: customerRes.messageId,
        dispatchMessageId: dispatchRes.messageId,
        message: 'Order confirmation email dispatched successfully.',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('[Send Email Error]:', error);
    return NextResponse.json(
      {
        error: 'Email Dispatch Failed',
        message: 'Unable to dispatch order confirmation email at this time.',
      },
      { status: 500 }
    );
  }
}
