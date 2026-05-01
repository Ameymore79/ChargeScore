import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ChargerScore — EV Charging Reliability for India',
  description: 'Find and compare EV charging stations by reliability and trust, not just distance.',
  keywords: ['EV charging', 'electric vehicle', 'India', 'charging stations', 'reliability'],
  openGraph: {
    title: 'ChargerScore',
    description: 'EV Charging Reliability for India',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0D1A0D',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-neutral-950 text-neutral-50 antialiased`}>
        <div className="mx-auto h-full max-w-md relative overflow-hidden">
          {children}
        </div>
      </body>
    </html>
  )
}
