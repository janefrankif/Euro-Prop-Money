import { NextResponse } from 'next/server';
import { getPublicPaymentConfig } from '../../../lib/payments.server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const config = getPublicPaymentConfig();
  return NextResponse.json(config, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
