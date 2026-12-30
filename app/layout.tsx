import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Convertisseur Universel — Outils dev & design gratuits',
  description: 'Convertisseur tout-en-un : couleurs, unités, encodage, JSON, timestamps, JWT, Base64, hash, regex. 100% client-side, gratuit, sans tracking.',
  keywords: ['convertisseur', 'hex rgb hsl', 'timestamp', 'jwt decoder', 'base64', 'json csv yaml', 'regex tester', 'url encode', 'hash generator', 'outils developpeur'],
  authors: [{ name: 'Convertisseur Universel' }],
  creator: 'Convertisseur Universel',
  publisher: 'Convertisseur Universel',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://convertisseur.pages.dev',
    title: 'Convertisseur Universel — Outils dev & design gratuits',
    description: 'Convertisseur tout-en-un : couleurs, unités, encodage, JSON, timestamps, JWT, Base64, hash, regex. 100% client-side, gratuit, sans tracking.',
    siteName: 'Convertisseur Universel',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Convertisseur Universel',
    description: 'Convertisseur tout-en-un pour devs & designers. Gratuit, rapide, sans tracking.',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f0f' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">{children}</body>
    </html>
  )
}