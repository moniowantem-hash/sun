import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Aref_Ruqaa,
  Playfair_Display,
} from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-en',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

const arefRuqaa = Aref_Ruqaa({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-ar-ruqah',
  display: 'swap',
});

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
      className={`${plusJakarta.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable} ${arefRuqaa.variable}`}
    >
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
