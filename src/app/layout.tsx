import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Providers } from '@/components/providers/Providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ShipGift - Free Marketplace, You Just Pay Shipping',
  description: 'A free online marketplace where items are given away for free. You only pay for shipping. Built for mutual aid and community support.',
  keywords: 'free stuff, marketplace, mutual aid, shipping, community, give away',
  authors: [{ name: 'ShipGift Team' }],
  creator: 'ShipGift',
  publisher: 'ShipGift',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://shipgift.com',
    siteName: 'ShipGift',
    title: 'ShipGift - Free Marketplace, You Just Pay Shipping',
    description: 'A free online marketplace where items are given away for free. You only pay for shipping.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ShipGift - Free Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShipGift - Free Marketplace, You Just Pay Shipping',
    description: 'A free online marketplace where items are given away for free. You only pay for shipping.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen bg-gray-50">
        <Providers>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
