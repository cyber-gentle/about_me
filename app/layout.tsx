import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://about-abraham.vercel.app'
  ),
  title: 'Abraham David — Backend Developer',
  description:
    'Abraham David builds backend systems and web apps in Go and JavaScript through project-based training.',
  keywords: [
    'Backend Developer',
    'Go',
    'Golang',
    'API Development',
    'Cloud',
    'Software Engineer',
    'Portfolio',
  ],
  authors: [{ name: 'Abraham David' }],
  openGraph: {
    title: 'Abraham David — Backend Developer',
    description:
      'Projects, skills and peer-to-peer learning in Go and JavaScript.',
    images: [{ url: '/profile.jpg', alt: 'Abraham David' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Abraham David — Backend Developer',
    description:
      'Projects, skills and peer-to-peer learning in Go and JavaScript.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050505',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrains.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
