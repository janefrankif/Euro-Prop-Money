import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

export const metadata: Metadata = buildMetadata(resolveRouteSEO('/blog'));

export default function BlogRoutePage() {
  return <AppWrapper initialPath="/blog" />;
}
