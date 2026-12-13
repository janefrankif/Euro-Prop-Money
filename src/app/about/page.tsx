import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

export const metadata: Metadata = buildMetadata(resolveRouteSEO('/about'));

export default function AboutRoutePage() {
  return <AppWrapper initialPath="/about" />;
}
