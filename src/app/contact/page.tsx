import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

export const metadata: Metadata = buildMetadata(resolveRouteSEO('/contact'));

export default function ContactRoutePage() {
  return <AppWrapper initialPath="/contact" />;
}
