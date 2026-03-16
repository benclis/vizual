import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'Vizual — AI Ürün Görseli',
  description: 'Stüdyo olmadan profesyonel ürün fotoğrafı. Trendyol, Amazon, Shopify için tek tıkla.',
  keywords: ['ürün fotoğrafı', 'AI', 'e-ticaret', 'Trendyol', 'Amazon', 'Shopify'],
  openGraph: {
    title: 'Vizual',
    description: 'AI ile profesyonel ürün görseli',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className={`${geist.variable} font-sans antialiased bg-gray-50 text-gray-900`}>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              borderRadius: '10px',
              background: '#1A1A2E',
              color: '#fff',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#22C55E', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  )
}
