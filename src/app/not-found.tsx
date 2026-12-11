import type { Metadata } from 'next';
import AppWrapper from './AppWrapper';

export const metadata: Metadata = {
  title: 'Page Not Found | CINE EURO Prop Money',
  description:
    'The requested prop money UK or prop money euro product page could not be located. Browse our compliant studio film prop catalog.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return <AppWrapper initialPath="/404" />;
}
