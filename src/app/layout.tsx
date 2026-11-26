// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { RootProvider } from '@/components/ui/RootProvider';

export const metadata: Metadata = {
  title: 'Lexicon – Smart Vocabulary Trainer',
  description: 'Master any language with intelligent spaced repetition and beautiful training modes.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0a0a0f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <RootProvider>
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
