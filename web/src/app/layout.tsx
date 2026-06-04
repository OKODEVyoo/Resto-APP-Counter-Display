import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RestoApp Counter',
  description: 'Restaurant counter display',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="bg-bg text-slate-100 overflow-hidden">
        {children}
      </body>
    </html>
  )
}
