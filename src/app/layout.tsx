import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { ClarityProvider } from '@/components/ClarityProvider';

const momoDisplay = localFont({
  src: '../../public/fonts/MomoTrustDisplay-Regular.ttf',
  weight: '400',
  display: 'swap',
  variable: '--font-momo-display',
});

const momoSans = localFont({
  src: '../../public/fonts/MomoTrustSans-VariableFont_wght.ttf',
  weight: '200 800',
  display: 'swap',
  variable: '--font-momo-sans',
});

export const metadata: Metadata = {
  title: 'JOMO — Joy of Missing Out',
  description: 'Không gian sắp xếp nhịp sống riêng và hạ nhiệt FOMO nhẹ nhàng lúc 22 giờ.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    title: 'JOMO',
    statusBarStyle: 'default',
  },
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FBFBFA',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${momoDisplay.variable} ${momoSans.variable}`}>
      <body>
        <ClarityProvider />
        {children}
      </body>
    </html>
  );
}
