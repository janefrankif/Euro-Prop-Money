import type { Metadata } from 'next';
import AppWrapper from '../AppWrapper';
import { buildMetadata, resolveRouteSEO } from '../../lib/seo';

export const metadata: Metadata = buildMetadata(resolveRouteSEO('/compliance'));

export default function ComplianceRoutePage() {
  return <AppWrapper initialPath="/compliance" />;
}
