import './globals.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Inter } from 'next/font/google';
import { clsx } from 'clsx';
import { ThemeProvider } from '@/components/themProviders';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, JsonLd, SITE_NAME, TWITTER, organizationLd, websiteLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

const geist = localFont({
  src: './fonts/GeistVF.woff',
  weight: '100 900',
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  weight: '100 900',
  variable: '--font-geist-mono',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#141414' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    'React components',
    'Tailwind components',
    'shadcn registry',
    'React blocks',
    'React app templates',
    'Next.js templates',
  ],
  authors: [{ name: 'Nick Kengne', url: 'https://x.com/codeewithnick' }],
  creator: 'Nick Kengne',
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: { type: 'website', locale: 'en_US', siteName: SITE_NAME, url: SITE_URL, title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  twitter: { card: 'summary', site: TWITTER, creator: TWITTER, title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  category: 'technology',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={clsx(
        "min-h-screen bg-page w-full overflow-x-hidden",
        geist.variable,
        geistMono.variable,
        inter.variable,
        "font-sans",
        { "debug-screens": process.env.NODE_ENV === "development" }
      )}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <JsonLd data={[organizationLd(), websiteLd()]} />
      </body>
    </html>
  );
}
