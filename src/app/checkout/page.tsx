import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

export const metadata: Metadata = buildMetadata(resolveRouteSEO('/checkout'));

export default function CheckoutRoutePage() {
  return <AppWrapper initialPath="/checkout" />;
}
