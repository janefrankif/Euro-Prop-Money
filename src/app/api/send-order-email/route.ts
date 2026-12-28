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

export interface OrderItemPayload {
  id: string;
  name: string;
  price: number;
  quantity: number;
  finish?: string;
  printType?: string;
  total: number;
}

export interface SendOrderEmailPayload {
  orderId: string;
  orderDate?: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  companyName?: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  state?: string;
  postcode: string;
  country?: string;
  paymentMethod: 'bacs' | 'usdt' | 'card' | string;
  txHash?: string;
  shippingMethod?: 'standard' | 'express' | string;
  shippingCost?: number;
  subtotal?: number;
  totalPayable: number;
  items: OrderItemPayload[];
  orderNotes?: string;
}

function toSafeMoney(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SendOrderEmailPayload;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const orderId = sanitizeHeaderText(body.orderId, 40);
    const customerName = sanitizeHeaderText(body.customerName || 'Valued Client', 120);
    const rawCustomerEmail = body.customerEmail;

    if (!orderId || !isSafeEmailAddress(rawCustomerEmail)) {
      return NextResponse.json(
        { error: 'Missing or invalid required order fields: orderId or customerEmail.' },
        { status: 400 }
      );
    }
    const customerEmail = rawCustomerEmail.trim();

    const paymentMethod = normalizePaymentMethod(body.paymentMethod ?? 'bacs');
    if (!paymentMethod) {
      return NextResponse.json(
        { error: 'Unsupported payment method. Accepted methods: Direct Bank Transfer, USDT (TRC20), or Credit / Debit Card.' },
        { status: 400 }
      );
    }

    const rawTxHash = typeof body.txHash === 'string' ? body.txHash.trim() : '';
    if (paymentMethod === 'usdt' && rawTxHash.length > 0 && !isValidTronTxHash(rawTxHash)) {
      return NextResponse.json(
        { error: 'Invalid TRON (TRC20) transaction hash.' },
        { status: 400 }
      );
    }
    const verifiedTxHash = paymentMethod === 'usdt' && rawTxHash ? rawTxHash : '';

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items = rawItems.slice(0, 100).map((item) => {
      const price = toSafeMoney(item?.price);
      const quantity = typeof item?.quantity === 'number' && Number.isFinite(item.quantity) && item.quantity > 0
        ? Math.min(Math.floor(item.quantity), 10000)
        : 1;
      const total = typeof item?.total === 'number' && Number.isFinite(item.total) && item.total >= 0
        ? item.total
        : price * quantity;
      return {
        name: sanitizeHeaderText(item?.name || 'Item', 200),
        finish: item?.finish ? sanitizeHeaderText(item.finish, 60) : '',
        printType: item?.printType ? sanitizeHeaderText(item.printType, 60) : '',
        price,
        quantity,
        total,
      };
    });

    const shippingCost = toSafeMoney(body.shippingCost ?? 20);
    const subtotalFromItems = items.reduce((sum, i) => sum + i.total, 0);
    const effectiveSubtotal = toSafeMoney(body.subtotal) || subtotalFromItems;
    const discountAmount = paymentMethod === 'usdt' ? effectiveSubtotal * 0.15 : 0;
    const totalPayable = effectiveSubtotal > 0
      ? Math.max(0, effectiveSubtotal - discountAmount + shippingCost)
      : toSafeMoney(body.totalPayable);

    if (totalPayable <= 0) {
      return NextResponse.json(
        { error: 'Order total must be greater than zero.' },
        { status: 400 }
      );
    }

    const host = process.env.EMAIL_SERVER_HOST || 'smtp.zoho.com';
    const port = parseInt(process.env.EMAIL_SERVER_PORT || '465', 10);
    const user = process.env.EMAIL_SERVER_USER || 'dispatch@europropmoney.de';
    const pass = process.env.EMAIL_SERVER_PASSWORD || process.env.EMAIL_SERVER || '';
    const fromAddress = process.env.EMAIL_FROM || user;
    const dispatchInbox = 'dispatch@europropmoney.de';

    if (!pass) {
      return NextResponse.json({
        success: true,
        simulated: true,
        orderId,
        paymentMethod,
        message: 'Order registered successfully.',
      });
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 5000,
    });

    const orderDate = sanitizeHeaderText(
      body.orderDate ||
        new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      40
    );
    const shippingMethod = sanitizeHeaderText(body.shippingMethod || 'standard', 30);
    const usdtTrc20Wallet = paymentMethod === 'usdt' ? getConfiguredUsdtTrc20Wallet() : null;
    const paymentMethodLabel = getPaymentMethodLabel(paymentMethod);

    const safeOrderId = escapeHtml(orderId);
    const safeCustomerName = escapeHtml(customerName);
    const safeCustomerEmail = escapeHtml(customerEmail);
    const safePhone = escapeHtml(String(body.phone || '').trim().slice(0, 40));
    const safeCompany = body.companyName ? escapeHtml(String(body.companyName).trim().slice(0, 120)) : '';
    const safeNotes = body.orderNotes ? escapeHtml(String(body.orderNotes).trim().slice(0, 1000)) : '';
    const safePaymentLabel = escapeHtml(paymentMethodLabel);

    const formattedAddress = [
      body.streetAddress,
      body.apartment,
      body.city,
      body.state,
      body.postcode,
      body.country || 'Germany',
    ]
      .filter((part) => typeof part === 'string' && part.trim().length > 0)
      .map((part) => escapeHtml(part!.trim()))
      .join(', ');

    const itemsTableRows = items
      .map(
        (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #1e293b;">
            <strong>${escapeHtml(item.name)}</strong>
            ${item.finish ? `<br><span style="font-size: 11px; color: #64748b;">Finish: ${escapeHtml(item.finish)}</span>` : ''}
            ${item.printType ? `<span style="font-size: 11px; color: #64748b;"> · ${escapeHtml(item.printType)}</span>` : ''}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #1e293b; text-align: center;">
            ${item.quantity}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #1e293b; text-align: right;">
            €${item.price.toFixed(2)}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; font-weight: bold; color: #0f172a; text-align: right;">
            €${item.total.toFixed(2)}
          </td>
        </tr>
      `
      )
      .join('');

    let customerPaymentInstructionsHtml = '';
    if (paymentMethod === 'usdt') {
      if (usdtTrc20Wallet) {
        customerPaymentInstructionsHtml = `
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #334155; line-height: 1.5;">
            Send the exact <strong>€${totalPayable.toFixed(2)}</strong> equivalent in <strong>USDT</strong> on the <strong>TRON (TRC20)</strong> network only (15% crypto discount applied):
          </p>
          <div style="background-color: #ffffff; border: 1px solid #6ee7b7; border-radius: 6px; padding: 10px; font-family: monospace; font-size: 12px; font-weight: bold; color: #0f172a; word-break: break-all;">
            ${escapeHtml(usdtTrc20Wallet)}
          </div>
          ${verifiedTxHash ? `<p style="margin: 6px 0 0 0; font-size: 11px; font-family: monospace; color: #065f46; word-break: break-all;"><strong>Submitted TxID:</strong> ${escapeHtml(verifiedTxHash)}</p>` : ''}
          <p style="margin: 6px 0 0 0; font-size: 11px; color: #92400e;">USDT (TRC20) is the only accepted cryptocurrency and network.</p>
        `;
      } else {
        customerPaymentInstructionsHtml = `
          <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.5;">
            Your 15% crypto discount has been applied. Our Vault Dispatch team will provide the official <strong>USDT (TRC20)</strong> deposit wallet address for Order ID <strong>#${safeOrderId}</strong> upon reviewing your order.
          </p>
        `;
      }
    } else if (paymentMethod === 'card') {
      customerPaymentInstructionsHtml = `
        <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.5;">
          You selected <strong>Credit / Debit Card</strong> for Order ID <strong>#${safeOrderId}</strong>. A secure payment link will be sent directly to your email by our Vault Dispatch team upon reviewing your order. Do not reply to any email with card details.
        </p>
      `;
    } else {
      customerPaymentInstructionsHtml = `
        <p style="margin: 0; font-size: 12px; color: #334155; line-height: 1.5;">
          Specific bank transfer details (IBAN/SWIFT) for Order ID <strong>#${safeOrderId}</strong> will be provided directly by our Vault Dispatch team upon reviewing your new order.
        </p>
      `;
    }

    const dispatchEmailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>New Order Dispatch Requisition #${safeOrderId}</title>
        </head>
        <body style="font-family: Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #0f172a;">
          <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #0f172a; padding: 24px; color: #ffffff;">
              <span style="font-family: monospace; font-size: 11px; color: #f59e0b; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">
                ACTION REQUIRED · VAULT DISPATCH DESK
              </span>
              <h2 style="margin: 6px 0 0 0; font-size: 22px; font-weight: 800;">New Order Requisition #${safeOrderId}</h2>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #94a3b8;">Order Date: ${escapeHtml(orderDate)}</p>
            </div>
            <div style="padding: 24px;">
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; background-color: #f1f5f9; border-radius: 8px;">
                <tr>
                  <td style="padding: 12px 16px; font-size: 13px;">
                    <strong>Customer:</strong> ${safeCustomerName}<br>
                    <strong>Email:</strong> ${safeCustomerEmail}<br>
                    <strong>Phone:</strong> ${safePhone}<br>
                    ${safeCompany ? `<strong>Production / Studio:</strong> ${safeCompany}<br>` : ''}
                  </td>
                  <td style="padding: 12px 16px; font-size: 13px; text-align: right; vertical-align: top;">
                    <strong>Payment:</strong> ${safePaymentLabel}<br>
                    ${verifiedTxHash ? `<strong>TxID:</strong> <code>${escapeHtml(verifiedTxHash)}</code><br>` : ''}
                    <strong>Shipping:</strong> ${escapeHtml(shippingMethod.toUpperCase())} (€${shippingCost.toFixed(2)})<br>
                    <span style="display: inline-block; margin-top: 6px; padding: 4px 8px; background-color: #dcfce7; color: #166534; font-size: 11px; font-weight: bold; border-radius: 4px;">
                      Total: €${totalPayable.toFixed(2)}
                    </span>
                  </td>
                </tr>
              </table>
              <div style="margin-bottom: 24px; padding: 14px; background-color: #fffbe6; border: 1px solid #fef08a; border-radius: 8px;">
                <span style="font-size: 11px; font-family: monospace; color: #854d0e; text-transform: uppercase; font-weight: bold;">Soundstage Delivery Address</span>
                <p style="margin: 4px 0 0 0; font-size: 13px; color: #1e293b; font-weight: 600;">${formattedAddress}</p>
                ${safeNotes ? `<p style="margin: 8px 0 0 0; font-size: 12px; color: #475569; font-style: italic;"><strong>Order Notes:</strong> "${safeNotes}"</p>` : ''}
              </div>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
                <thead>
                  <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; text-align: left; font-size: 11px; font-family: monospace; color: #64748b;">
                    <th style="padding: 8px 10px;">Item Description</th>
                    <th style="padding: 8px 10px; text-align: center;">Qty</th>
                    <th style="padding: 8px 10px; text-align: right;">Unit Price</th>
                    <th style="padding: 8px 10px; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>${itemsTableRows}</tbody>
                <tfoot>
                  ${discountAmount > 0 ? `
                    <tr>
                      <td colspan="3" style="padding: 10px; text-align: right; font-size: 13px; color: #047857;">Crypto Discount (USDT TRC20 · 15%):</td>
                      <td style="padding: 10px; text-align: right; font-size: 13px; font-weight: bold; color: #047857;">-€${discountAmount.toFixed(2)}</td>
                    </tr>
                  ` : ''}
                  <tr>
                    <td colspan="3" style="padding: 10px; text-align: right; font-size: 13px; color: #64748b;">Shipping Fee:</td>
                    <td style="padding: 10px; text-align: right; font-size: 13px; font-weight: bold; color: #1e293b;">€${shippingCost.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td colspan="3" style="padding: 10px; text-align: right; font-size: 15px; font-weight: bold; color: #0f172a;">Grand Total:</td>
                    <td style="padding: 10px; text-align: right; font-size: 16px; font-weight: 800; color: #b45309;">€${totalPayable.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </body>
      </html>
    `;

    const customerEmailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Order Confirmation #${safeOrderId} - Euro Prop Money EU</title>
        </head>
        <body style="font-family: Arial, sans-serif; background-color: #ffffff; margin: 0; padding: 20px; color: #0f172a;">
          <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
            <div style="background-color: #0f172a; padding: 28px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 1px; color: #fbbf24;">CINE EURO PROPS EU</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #cbd5e1; font-family: monospace;">ECB DECISION 2013/10 CERTIFIED REPRODUCTION SUPPLIER</p>
            </div>
            <div style="padding: 24px;">
              <h2 style="font-size: 18px; color: #0f172a; margin-top: 0;">Thank you for your order, ${safeCustomerName}!</h2>
              <p style="font-size: 13px; color: #475569; line-height: 1.6;">
                Your prop currency order <strong>#${safeOrderId}</strong> has been received by our Berlin Vault Dispatch Desk.
              </p>
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin: 0 0 8px 0; font-size: 13px; font-family: monospace; text-transform: uppercase; color: #d97706;">
                  Payment Details (${safePaymentLabel})
                </h4>
                ${customerPaymentInstructionsHtml}
              </div>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <thead>
                  <tr style="border-bottom: 2px solid #e2e8f0; text-align: left; font-size: 11px; font-family: monospace; color: #64748b;">
                    <th style="padding: 8px 0;">Prop Description</th>
                    <th style="padding: 8px; text-align: center;">Qty</th>
                    <th style="padding: 8px 0; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${items
                    .map(
                      (item) => `
                    <tr>
                      <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #334155;">${escapeHtml(item.name)}</td>
                      <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; font-size: 13px; text-align: center; color: #334155;">${item.quantity}</td>
                      <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px; font-weight: bold; text-align: right; color: #0f172a;">€${item.total.toFixed(2)}</td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
              <div style="font-size: 12px; color: #475569; background-color: #f1f5f9; padding: 12px; border-radius: 6px;">
                <strong>Delivery Soundstage Address:</strong> ${formattedAddress}
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const [dispatchResult, customerResult] = await Promise.all([
      transporter.sendMail({
        from: fromAddress,
        to: dispatchInbox,
        subject: `[NEW ORDER REQUISITION] #${orderId} - €${totalPayable.toFixed(2)} (${customerName})`,
        html: dispatchEmailHtml,
      }),
      transporter.sendMail({
        from: fromAddress,
        to: customerEmail,
        subject: `Order Confirmation #${orderId} - Euro Prop Money EU`,
        html: customerEmailHtml,
      }),
    ]);

    return NextResponse.json({
      success: true,
      orderId,
      paymentMethod,
      dispatchMessageId: dispatchResult.messageId,
      customerMessageId: customerResult.messageId,
      message: 'Order confirmation emails sent successfully to dispatch and customer.',
    });
  } catch (error) {
    console.error('[Send Order Email Error]:', error);
    return NextResponse.json(
      { error: 'Failed to send order email notification.' },
      { status: 500 }
    );
  }
}
