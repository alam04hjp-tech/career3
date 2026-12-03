// File: app/page.tsx
import type { Metadata } from 'next';
import HomeClient from './HomeClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://career3.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'CareerSathi — Latest Sarkari Jobs 2026, Results, Admit Card, Mock Tests & Free Form Tools',
  description:
    'Check latest Sarkari Naukri 2026 notifications, Admit Cards, Results, Answer Keys, free CBT Mock Tests, and 100% private browser tools for Exam Form Photo, 6x2cm Signature & PDF.',
  keywords: [
    'CareerSathi',
    'Sarkari Result 2026',
    'Latest Government Jobs 2026',
    'SSC 6x2cm Signature Resizer',
    'Exact KB PDF Compressor',
    'Free CBT Mock Test Online',
    'Admit Card 2026',
    'Bihar Sarkari Jobs',
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'CareerSathi — Sarkari Jobs 2026, Free Exam Form Tools & CBT Mock Tests',
    description:
      'All-in-one portal for Indian exam aspirants: Verified Job Notifications, Admit Cards, Results, CBT Mock Tests & Free Photo/PDF Utilities.',
    url: SITE_URL,
    siteName: 'CareerSathi',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CareerSathi — Sarkari Jobs 2026 & Free Student Exam Tools',
    description:
      'Latest government job alerts, free CBT mock tests, and instant browser-based Photo, 6x2cm Signature & PDF tools.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'CareerSathi',
        description:
          'Indian Government Exam Portal with Latest Jobs, Results, Admit Cards, CBT Mock Tests, and Free Student Document Tools.',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'CareerSathi',
        url: SITE_URL,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <HomeClient />
    </>
  );
}