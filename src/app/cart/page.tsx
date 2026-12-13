import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

export const metadata: Metadata = buildMetadata(resolveRouteSEO('/cart'));

export default function CartRoutePage() {
  return <AppWrapper initialPath="/cart" />;
}
