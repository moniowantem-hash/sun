import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SunCell — Smart Solar Energy Platform',
  description:
    'An integrated smart platform for solar energy systems management covering pre-sale visual load design, MCKP budget optimization, marketplace matching, post-sale weather monitoring, and RAG technical assistance.',
  openGraph: {
    title: 'SunCell — Smart Solar Energy Platform',
    description:
      'Visual solar load calculator, MCKP budget optimizer, certified marketplace & technicians, OpenWeather predictive load alerts, and catalog-grounded RAG assistant.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SunCell — Smart Solar Energy Platform',
    description:
      'Visual solar load calculator, MCKP budget optimizer, and smart post-sale energy management.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
