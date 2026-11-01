import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import { StoreLayoutShell } from '@/components/layout/StoreLayoutShell';
import { SITE_NAME, SITE_TAGLINE, SITE_DESCRIPTION } from '@/lib/constants';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  icons: {
    icon: '/logo.svg',
    shortcut: '/logo.svg',
    apple: '/logo.svg',
  },
  keywords: [
    'VED-HUB',
    'ved-hub.in',
    'Brother Printer Ink',
    'BT5000 Ink Set',
    'Everyday essentials',
    'Cartridges',
    'Bracelets',
    'Hand accessories',
    'Shopping India',
  ],
  authors: [{ name: 'VED-HUB Team' }],
  openGraph: {
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: 'en_IN',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#171717',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3006087447611596"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-white text-[#171717] antialiased flex flex-col font-sans selection:bg-[#171717] selection:text-white">
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <ToastProvider>
                <StoreLayoutShell>{children}</StoreLayoutShell>
              </ToastProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
